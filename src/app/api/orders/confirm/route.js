import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Order from "@/app/models/Order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("order_number");

    if (
      !orderNumber ||
      !/^ELN-[A-F0-9]{32}$/.test(orderNumber)
    ) {
      return NextResponse.json(
        { error: "Invalid order number." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      orderNumber,
      paymentMethod: "cod",
    }).lean();

    if (!order) {
      return NextResponse.json(
        { error: "Order could not be found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customer.name,
        email: order.customer.email,
        currency: order.currency,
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
    console.error("COD order confirmation error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve your order." },
      { status: 500 }
    );
  }
}