import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/app/lib/mongodb";
import User from "@/app/models/User";
import Order from "@/app/models/Order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

    const body = await request.json();

    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim()
        : "";

    if (!orderNumber) {
      return NextResponse.json(
        { success: false, message: "Order number is required." },
        { status: 400 }
      );
    }

    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    if (order.paymentMethod !== "cod") {
      return NextResponse.json(
        { success: false, message: "This action is only available for COD orders." },
        { status: 400 }
      );
    }

    if (order.orderStatus !== "delivered") {
      return NextResponse.json(
        { success: false, message: "Only delivered COD orders can be marked as paid." },
        { status: 409 }
      );
    }

    if (order.paymentStatus !== "pending") {
      return NextResponse.json(
        { success: false, message: "This order is not awaiting payment." },
        { status: 409 }
      );
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        orderNumber,
        paymentMethod: "cod",
        paymentStatus: "pending",
        orderStatus: "delivered",
      },
      {
        $set: {
          paymentStatus: "paid",
          paidAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("orderNumber paymentMethod paymentStatus orderStatus paidAt");

    if (!updatedOrder) {
      return NextResponse.json(
        { success: false, message: "The order changed before payment could be updated. Refresh and try again." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "COD payment marked as paid.",
        order: {
          orderNumber: updatedOrder.orderNumber,
          paymentMethod: updatedOrder.paymentMethod,
          paymentStatus: updatedOrder.paymentStatus,
          orderStatus: updatedOrder.orderStatus,
          paidAt: updatedOrder.paidAt,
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

    console.error("Admin COD payment PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update payment status." },
      { status: 500 }
    );
  }
}