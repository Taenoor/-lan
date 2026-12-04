import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/app/lib/mongodb";
import User from "@/app/models/User";
import Order from "@/app/models/Order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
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

    let decoded;

    try {
      decoded = jwt.verify(sessionToken, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      return NextResponse.json(
        { success: false, message: "Your session is invalid or expired." },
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

    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .select(
        "orderNumber customer shippingAddress items total currency paymentMethod paymentStatus orderStatus createdAt"
      )
      .lean();

    return NextResponse.json(
      {
        success: true,
        orders: orders.map((order) => ({
          ...order,
          _id: String(order._id),
          items: (order.items || []).map((item) => ({
            ...item,
            _id: item._id ? String(item._id) : undefined,
          })),
        })),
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

    console.error("Admin orders GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch orders." },
      { status: 500 }
    );
  }
}