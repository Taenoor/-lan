import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/app/lib/mongodb";
import User from "@/app/models/User";
import Order from "@/app/models/Order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedStatuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function PATCH(request) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("elan_session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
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

    const decoded = jwt.verify(
      sessionToken,
      secret,
      { algorithms: ["HS256"] }
    );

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

    const admin = await User.findById(decoded.sub)
      .select("role passwordChangedAt");

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    if (
      admin.passwordChangedAt &&
      decoded.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Your session is no longer valid. Please log in again.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim()
        : "";
    const orderStatus =
      typeof body.orderStatus === "string"
        ? body.orderStatus.trim().toLowerCase()
        : "";

    if (!orderNumber || !allowedStatuses.includes(orderStatus)) {
      return NextResponse.json(
        { success: false, message: "Invalid order number or status." },
        { status: 400 }
      );
    }

    const order = await Order.findOneAndUpdate(
      { orderNumber },
      { $set: { orderStatus } },
      { new: true, runValidators: true }
    ).select("orderNumber orderStatus");

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Order status updated successfully.",
        order: {
          orderNumber: order.orderNumber,
          orderStatus: order.orderStatus,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return NextResponse.json(
        { success: false, message: "Your session is invalid or expired." },
        { status: 401 }
      );
    }

    console.error("Admin order status PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update order status." },
      { status: 500 }
    );
  }
}