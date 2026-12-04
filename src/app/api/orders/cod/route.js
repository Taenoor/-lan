import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import connectDB from "@/app/lib/mongodb";
import Order from "@/app/models/Order";
import Product from "@/app/models/Product";
import StoreSettings from "@/app/models/StoreSettings";
import { getAuthenticatedUser } from "@/app/lib/auth";
import { sendEmail } from "@/app/lib/sendEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendNewOrderNotification(order) {
  try {
    const settings = await StoreSettings.findOne()
      .select("email notifications notifyNewOrders")
      .lean();

    if (
      !settings ||
      !settings.notifications ||
      !settings.notifyNewOrders ||
      !settings.email
    ) {
      return;
    }

    const customerName = escapeHtml(order.customer.name);
    const customerEmail = escapeHtml(order.customer.email);
    const orderNumber = escapeHtml(order.orderNumber);

    const itemsHtml = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #e5e2dc;">
              ${escapeHtml(item.name)}
            </td>
            <td style="padding: 12px 0; border-bottom: 1px solid #e5e2dc; text-align: center;">
              ${item.quantity}
            </td>
            <td style="padding: 12px 0; border-bottom: 1px solid #e5e2dc; text-align: right;">
              Rs. ${Number(item.subtotal).toLocaleString("en-PK")}
            </td>
          </tr>
        `
      )
      .join("");

    await sendEmail({
      to: settings.email,
      subject: `New Order ${order.orderNumber} | Élan`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #292725;">
          <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 30px;">Élan</h1>
          <div style="height: 1px; background: #e5e2dc; margin: 24px 0;"></div>
          <p style="font-size: 12px; letter-spacing: 3px; color: #777;">ORDER NOTIFICATION</p>
          <h2 style="font-family: Georgia, serif; font-weight: 400; font-size: 25px;">A New Order Has Been Placed</h2>
          <p style="font-size: 14px; color: #666;">Order number: <strong>${orderNumber}</strong></p>

          <div style="background: #f4f3ef; padding: 22px; margin-top: 24px;">
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Email:</strong> ${customerEmail}</p>
            <p><strong>Payment:</strong> Cash on Delivery</p>
            <p><strong>Payment Status:</strong> Pending</p>
          </div>

          <h3 style="font-family: Georgia, serif; font-weight: 400; margin-top: 30px;">Order Items</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <thead>
              <tr>
                <th style="text-align: left; padding: 12px 0;">Product</th>
                <th style="text-align: center; padding: 12px 0;">Qty</th>
                <th style="text-align: right; padding: 12px 0;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <h3 style="text-align: right; font-size: 19px; margin-top: 24px;">
            Total: Rs. ${Number(order.total).toLocaleString("en-PK")}
          </h3>

          <p style="font-size: 12px; color: #888; margin-top: 30px;">
            This is an automated notification from your Élan store.
          </p>
        </div>
      `,
      text: `New order placed at Élan.\n\nOrder: ${order.orderNumber}\nCustomer: ${order.customer.name}\nEmail: ${order.customer.email}\nPayment: Cash on Delivery\n\n${order.items.map((item) => `${item.name} x ${item.quantity}: Rs. ${item.subtotal}`).join("\n")}\n\nTotal: Rs. ${order.total}`,
    });
  } catch {
    console.error("New order email notification failed.");
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const { items, customer, shippingAddress } = body ?? {};

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        { error: "Your cart is empty or invalid." },
        { status: 400 }
      );
    }

    if (
      !customer ||
      typeof customer.name !== "string" ||
      !customer.name.trim() ||
      typeof customer.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim()) ||
      typeof customer.phone !== "string" ||
      !customer.phone.trim() ||
      !shippingAddress ||
      typeof shippingAddress.address !== "string" ||
      !shippingAddress.address.trim() ||
      typeof shippingAddress.city !== "string" ||
      !shippingAddress.city.trim() ||
      typeof shippingAddress.country !== "string" ||
      !shippingAddress.country.trim()
    ) {
      return NextResponse.json(
        { error: "Please provide valid customer and delivery details." },
        { status: 400 }
      );
    }

    const seenIds = new Set();

    for (const item of items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !item.productId.trim() ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        seenIds.has(item.productId)
      ) {
        return NextResponse.json(
          { error: "Your cart contains an invalid item." },
          { status: 400 }
        );
      }

      seenIds.add(item.productId);
    }

    await connectDB();

    const productIds = Array.from(seenIds);

    const products = await Product.find({
      id: { $in: productIds },
    }).lean();

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "A product in your cart could not be found." },
        { status: 400 }
      );
    }

    const orderItems = items.map((item) => {
      const product = products.find(
        (entry) => entry.id === item.productId
      );

      const unitPrice = Number(product.price);

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error("Invalid product price.");
      }

      return {
        productId: product.id,
        name: product.name,
        image: product.images?.[0] || "",
        quantity: item.quantity,
        unitPrice,
        subtotal: unitPrice * item.quantity,
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const user = await getAuthenticatedUser(request);

    const order = await Order.create({
      orderNumber: `ELN-${randomUUID().replace(/-/g, "").toUpperCase()}`,
      user: user ? new mongoose.Types.ObjectId(user.id) : null,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        phone: customer.phone.trim(),
      },
      shippingAddress: {
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        postalCode: String(shippingAddress.postalCode || "").trim(),
        country: shippingAddress.country.trim(),
      },
      items: orderItems,
      subtotal,
      total: subtotal,
      currency: "pkr",
      paymentMethod: "cod",
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    await sendNewOrderNotification(order);

    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully.",
        order: {
          id: order._id.toString(),
          orderNumber: order.orderNumber,
          total: order.total,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          orderStatus: order.orderStatus,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("COD order error:", error);

    return NextResponse.json(
      { error: "Unable to place your order. Please try again." },
      { status: 500 }
    );
  }
}