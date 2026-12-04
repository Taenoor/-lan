import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import Order from "../../../models/Order";
import Product from "../../../models/Product";

export const dynamic = "force-dynamic";

function getCustomerAnalytics(orders) {
  const customerOrders = {};

  orders.forEach((order) => {
    const email = order.customer?.email?.trim().toLowerCase();

    if (!email) return;

    customerOrders[email] = (customerOrders[email] || 0) + 1;
  });

  const customerCounts = Object.values(customerOrders);
  const totalCustomers = customerCounts.length;

  const returningCustomers = customerCounts.filter(
    (count) => count > 1
  ).length;

  return {
    totalCustomers,
    returningCustomers,
    repeatCustomerRate:
      totalCustomers > 0
        ? (returningCustomers / totalCustomers) * 100
        : 0,
  };
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("elan_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.json(
        { success: false, message: "Authentication configuration error." },
        { status: 500 }
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid session." },
        { status: 401 }
      );
    }

    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      typeof decoded.iat !== "number"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid session." },
        { status: 401 }
      );
    }

    await connectDB();

    const admin = await User.findById(decoded.sub)
      .select("role passwordChangedAt")
      .lean();

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Forbidden." },
        { status: 403 }
      );
    }

    if (
      admin.passwordChangedAt &&
      decoded.iat < admin.passwordChangedAt.getTime() / 1000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Your session has expired. Please log in again.",
        },
        { status: 401 }
      );
    }

    const [orders, products, totalProducts] = await Promise.all([
      Order.find({})
        .select(
          "orderNumber customer items total currency paymentMethod paymentStatus orderStatus createdAt"
        )
        .sort({ createdAt: -1 })
        .lean(),

      Product.find({})
        .select("id name category price images popularity")
        .lean(),

      Product.countDocuments(),
    ]);

    const paidOrders = orders.filter(
      (order) => order.paymentStatus === "paid"
    );

    const totalSales = paidOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    const averageOrderValue =
      paidOrders.length > 0
        ? totalSales / paidOrders.length
        : 0;

    const customerAnalytics = getCustomerAnalytics(orders);

    const productSales = {};
    const productLookup = {};

    products.forEach((product) => {
      const id = String(product.id || product._id);

      const entry = {
        unitsSold: 0,
        revenue: 0,
      };

      productLookup[id] = entry;

      if (product._id) {
        productLookup[String(product._id)] = entry;
      }

      if (product.name) {
        productLookup[String(product.name)] = entry;
      }

      productSales[id] = entry;
    });

    paidOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = String(item.productId || item.name || "");
        const product = productLookup[key];

        if (!product) return;

        product.unitsSold += Number(item.quantity || 0);
        product.revenue += Number(item.subtotal || 0);
      });
    });

    const enrichedProducts = products
      .map((product) => {
        const id = String(product.id || product._id);
        const sales = productSales[id] || {
          unitsSold: 0,
          revenue: 0,
        };

        return {
          id,
          name: product.name,
          category: product.category,
          price: Number(product.price || 0),
          image: product.images?.[0] || "",
          popularity: Number(product.popularity || 0),
          unitsSold: sales.unitsSold,
          revenue: sales.revenue,
        };
      })
      .sort((a, b) => {
        if (b.unitsSold !== a.unitsSold) {
          return b.unitsSold - a.unitsSold;
        }

        return b.popularity - a.popularity;
      });

    const dashboardData = {
      metrics: {
        totalSales,
        totalOrders: orders.length,
        totalPaidOrders: paidOrders.length,
        averageOrderValue,
        totalCustomers: customerAnalytics.totalCustomers,
        returningCustomers: customerAnalytics.returningCustomers,
        repeatCustomerRate: customerAnalytics.repeatCustomerRate,
        pendingOrders: orders.filter(
          (order) => order.paymentStatus === "pending"
        ).length,
        totalProducts,
      },

      orders: orders.map((order) => ({
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || "Unknown customer",
        customerEmail: order.customer?.email || "",
        items: (order.items || []).map((item) => ({
          productId: item.productId?.toString() || "",
          name: item.name,
          quantity: Number(item.quantity || 0),
          subtotal: Number(item.subtotal || 0),
        })),
        total: Number(order.total || 0),
        currency: order.currency || "PKR",
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt
          ? new Date(order.createdAt).toISOString()
          : null,
      })),

      products: enrichedProducts.slice(0, 6),

      productAnalytics: enrichedProducts.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category,
        unitsSold: product.unitsSold,
        revenue: product.revenue,
      })),
    };

    return NextResponse.json(
      {
        success: true,
        data: dashboardData,
        updatedAt: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Admin dashboard API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load dashboard data." },
      { status: 500 }
    );
  }
}