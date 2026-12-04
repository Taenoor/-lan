import { NextResponse } from "next/server";
import Stripe from "stripe";
import connectDB from "@/app/lib/mongodb";
import Product from "@/app/models/Product";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    if (
      !process.env.STRIPE_SECRET_KEY ||
      !process.env.NEXT_PUBLIC_APP_URL
    ) {
      return NextResponse.json(
        { error: "Checkout is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const { items } = body ?? {};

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

    const lineItems = items.map((item) => {
      const product = products.find(
        (entry) => entry.id === item.productId
      );

      const price = Number(product.price);

      if (
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isSafeInteger(Math.round(price * 100))
      ) {
        throw new Error("Invalid product price.");
      }

      const productData = {
        name: product.name,
        metadata: {
          productId: product.id,
        },
      };

      const firstImage = product.images?.[0];

      if (typeof firstImage === "string" && firstImage.trim()) {
        try {
          const appUrl = new URL(process.env.NEXT_PUBLIC_APP_URL);
          const imageUrl = new URL(firstImage, appUrl);

          if (
            appUrl.protocol === "https:" &&
            imageUrl.protocol === "https:" &&
            imageUrl.origin === appUrl.origin
          ) {
            productData.images = [imageUrl.toString()];
          }
        } catch {
          console.warn("Skipping invalid product image:", product.id);
        }
      }

      return {
        price_data: {
          currency: "pkr",
          product_data: productData,
          unit_amount: Math.round(price * 100),
        },
        quantity: item.quantity,
      };
    });

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      phone_number_collection: {
        enabled: true,
      },
      shipping_address_collection: {
        allowed_countries: ["PK"],
      },
      metadata: {
        productIds: productIds.join(",").slice(0, 500),
      },
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/cancel`,
    });

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);

    return NextResponse.json(
      { error: "Unable to create checkout session." },
      { status: 500 }
    );
  }
}