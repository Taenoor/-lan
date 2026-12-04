import { NextResponse } from "next/server";
import Stripe from "stripe";
import connectDB from "@/app/lib/mongodb";
import Order from "@/app/models/Order";
import Product from "@/app/models/Product";
import StoreSettings from "@/app/models/StoreSettings";
import { sendEmail } from "@/app/lib/sendEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

async function sendNewOrderNotification(order) {
  try {
    const settings = await StoreSettings.findOne()
      .select("email notifications notifyNewOrders")
      .lean();

    if (
      !settings?.email ||
      settings.notifications === false ||
      settings.notifyNewOrders === false
    ) {
      return;
    }

    const currency = (order.currency || "pkr").toUpperCase();

    const formatPrice = (amount) =>
      new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency,
      }).format(Number(amount) || 0);

    const itemRows = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding:12px;border-bottom:1px solid #eee;">
              ${escapeHtml(item.name)}
            </td>
            <td style="padding:12px;border-bottom:1px solid #eee;text-align:center;">
              ${item.quantity}
            </td>
            <td style="padding:12px;border-bottom:1px solid #eee;text-align:right;">
              ${formatPrice(item.subtotal)}
            </td>
          </tr>
        `
      )
      .join("");

    await sendEmail({
      to: settings.email,
      subject: `New Paid Order: ${order.orderNumber} | Élan`,
      html: `
        <div style="font-family:Arial,sans-serif;color:#25231f;max-width:650px;margin:auto;">
          <div style="background:#68764b;padding:28px;text-align:center;color:white;">
            <h1 style="margin:0;font-family:Georgia,serif;font-weight:normal;">Élan</h1>
            <p style="margin:10px 0 0;font-size:12px;letter-spacing:2px;">NEW ORDER RECEIVED</p>
          </div>

          <div style="padding:28px;">
            <h2 style="font-family:Georgia,serif;font-weight:normal;">
              A new payment has been received.
            </h2>

            <p><strong>Order Number:</strong> ${escapeHtml(order.orderNumber)}</p>
            <p><strong>Payment Method:</strong> Stripe</p>
            <p><strong>Payment Status:</strong> Paid</p>
            <p><strong>Order Status:</strong> ${escapeHtml(order.orderStatus)}</p>

            <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />

            <h3>Customer Details</h3>
            <p><strong>Name:</strong> ${escapeHtml(order.customer.name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(order.customer.email)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(order.customer.phone)}</p>

            <h3 style="margin-top:28px;">Delivery Address</h3>
            <p>
              ${escapeHtml(order.shippingAddress.address)}<br />
              ${escapeHtml(order.shippingAddress.city)}
              ${escapeHtml(order.shippingAddress.postalCode)}<br />
              ${escapeHtml(order.shippingAddress.country)}
            </p>

            <h3 style="margin-top:28px;">Order Items</h3>

            <table style="width:100%;border-collapse:collapse;font-size:14px;">
              <thead>
                <tr style="background:#f5f5f0;">
                  <th style="padding:12px;text-align:left;">Product</th>
                  <th style="padding:12px;text-align:center;">Qty</th>
                  <th style="padding:12px;text-align:right;">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${itemRows}
              </tbody>
            </table>

            <div style="margin-top:24px;text-align:right;">
              <p><strong>Subtotal:</strong> ${formatPrice(order.subtotal)}</p>
              <h2 style="font-family:Georgia,serif;font-weight:normal;">
                Total Paid: ${formatPrice(order.total)}
              </h2>
            </div>
          </div>
        </div>
      `,
      text: `
New Paid Order: ${order.orderNumber}

Payment Method: Stripe
Payment Status: Paid
Order Status: ${order.orderStatus}

Customer: ${order.customer.name}
Email: ${order.customer.email}
Phone: ${order.customer.phone}

Delivery Address:
${order.shippingAddress.address}
${order.shippingAddress.city}
${order.shippingAddress.postalCode}
${order.shippingAddress.country}

Items:
${order.items
  .map(
    (item) =>
      `${item.name} x ${item.quantity} - ${formatPrice(item.subtotal)}`
  )
  .join("\n")}

Total Paid: ${formatPrice(order.total)}
      `,
    });
  } catch (error) {
    console.error("New Stripe order notification failed:", error);
  }
}

export async function GET(request) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        { error: "Payment verification is not configured." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");

    if (
      !sessionId ||
      !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId)
    ) {
      return NextResponse.json(
        { error: "Invalid checkout session." },
        { status: 400 }
      );
    }

    const stripe = new Stripe(secretKey);

    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items.data.price.product"],
    });

    if (session.payment_status !== "paid") {
      return NextResponse.json({
        paid: false,
        status: session.payment_status,
      });
    }

    await connectDB();

    let order = await Order.findOne({
      stripeSessionId: session.id,
    }).lean();

    let orderWasCreated = false;

    if (!order) {
      const productIds = String(
        session.metadata?.productIds || ""
      )
        .split(",")
        .filter(Boolean);

      if (!productIds.length) {
        return NextResponse.json(
          { error: "Order product information is missing." },
          { status: 400 }
        );
      }

      const products = await Product.find({
        id: { $in: productIds },
      }).lean();

      const lineItems = session.line_items?.data || [];

      const orderItems = lineItems.map((item) => {
        const stripeProduct = item.price?.product;

        const productId =
          (typeof stripeProduct === "object" && stripeProduct !== null
            ? stripeProduct.metadata?.productId
            : null) ||
          item.price?.metadata?.productId;

        const product = products.find(
          (entry) => entry.id === productId
        );

        if (!product || !Number.isInteger(item.quantity)) {
          console.error("Stripe product matching details:", {
            stripeProductId:
              typeof stripeProduct === "object"
                ? stripeProduct?.id
                : stripeProduct,
            metadataProductId: productId,
            availableProductIds: products.map((entry) => entry.id),
          });

          throw new Error("Unable to match Stripe order products.");
        }

        const unitPrice = Number(
          item.price?.unit_amount ?? 0
        ) / 100;

        return {
          productId: product.id,
          name: product.name,
          image: product.images?.[0] || "",
          quantity: item.quantity,
          unitPrice,
          subtotal: unitPrice * item.quantity,
        };
      });

      if (!orderItems.length) {
        throw new Error("Stripe order contains no items.");
      }

      const total = orderItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      const customer = session.customer_details;

      const shippingDetails =
        session.shipping_details ||
        session.collected_information?.shipping_details;

      const deliveryAddress = shippingDetails?.address;

      const customerName =
        shippingDetails?.name || customer?.name;

      if (
        !customerName ||
        !customer?.email ||
        !customer?.phone ||
        !deliveryAddress?.line1 ||
        !deliveryAddress?.city ||
        !deliveryAddress?.country
      ) {
        return NextResponse.json(
          { error: "Customer or delivery information is incomplete." },
          { status: 400 }
        );
      }

      const upsertResult = await Order.findOneAndUpdate(
        { stripeSessionId: session.id },
        {
          $setOnInsert: {
            orderNumber: session.id,
            customer: {
              name: customerName,
              email: customer.email,
              phone: customer.phone,
            },
            shippingAddress: {
              address: deliveryAddress.line1,
              city: deliveryAddress.city,
              postalCode: deliveryAddress.postal_code || "",
              country: deliveryAddress.country,
            },
            items: orderItems,
            subtotal: total,
            total,
            currency: session.currency || "pkr",
            paymentMethod: "stripe",
            paymentStatus: "paid",
            orderStatus: "confirmed",
            stripeSessionId: session.id,
            paidAt: new Date(),
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
          setDefaultsOnInsert: true,
          includeResultMetadata: true,
        }
      ).lean();

      order = upsertResult.value;

      orderWasCreated =
        upsertResult.lastErrorObject?.updatedExisting === false;

      if (!order) {
        throw new Error("Unable to save the Stripe order.");
      }
    }

    if (orderWasCreated) {
      await sendNewOrderNotification(order);
    }

    return NextResponse.json({
      paid: true,
      order: {
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        customerName: order.customer.name,
        email: order.customer.email,
        currency: order.currency.toUpperCase(),
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          total: item.subtotal,
        })),
      },
    });
  } catch (error) {
    console.error("Stripe payment verification error:", error);

    return NextResponse.json(
      { error: "Unable to verify and save this payment." },
      { status: 500 }
    );
  }
}