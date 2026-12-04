import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "../lib/mongodb";
import User from "../models/User";
import Order from "../models/Order";
import Product from "../models/Product";
import AdminDashboard from "./AdminDashboard";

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

function getProductAnalytics(orders) {
  const productSales = {};

  orders
    .filter((order) => order.paymentStatus === "paid")
    .forEach((order) => {
      (order.items || []).forEach((item) => {
        const id = item.productId || item.name;

        if (!productSales[id]) {
          productSales[id] = {
            unitsSold: 0,
            revenue: 0,
          };
        }

        productSales[id].unitsSold += Number(item.quantity || 0);
        productSales[id].revenue += Number(item.subtotal || 0);
      });
    });

  return productSales;
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("elan_session")?.value;

  if (!token) {
    redirect("/account");
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    redirect("/account");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
  } catch {
    redirect("/account");
  }

  if (
    !decoded ||
    typeof decoded.sub !== "string" ||
    typeof decoded.iat !== "number"
  ) {
    redirect("/account");
  }

  await connectDB();

  const admin = await User.findById(decoded.sub)
    .select("name email role passwordChangedAt")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/");
  }

  if (
    admin.passwordChangedAt &&
    decoded.iat < admin.passwordChangedAt.getTime() / 1000
  ) {
    redirect("/account");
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
  const productAnalytics = getProductAnalytics(orders);

  const enrichedProducts = products
    .map((product) => {
      const sales =
        productAnalytics[product.id] || {
          unitsSold: 0,
          revenue: 0,
        };

      return {
        id: product.id,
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
        productId: item.productId || "",
        name: item.name,
        quantity: Number(item.quantity || 0),
        subtotal: Number(item.subtotal || 0),
      })),
      total: Number(order.total || 0),
      currency: order.currency || "usd",
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
      createdAt: order.createdAt?.toISOString() || null,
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

  return (
    <AdminDashboard
      admin={{
        name: admin.name,
        email: admin.email,
      }}
      data={dashboardData}
    />
  );
}