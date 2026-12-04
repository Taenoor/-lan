import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Product from "@/app/models/Product";
import perfumes from "@/app/Data/perfumes";

export const runtime = "nodejs";

function parsePrice(price) {
  const normalized = String(price)
    .trim()
    .replace(/^(Rs\.?|PKR)\s*/i, "")
    .replace(/,/g, "")
    .replace(/\s/g, "");

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error(`Invalid product price: ${price}`);
  }

  const amount = Number(normalized);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(`Invalid product price: ${price}`);
  }

  return amount;
}

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "This endpoint is only available in development." },
      { status: 403 }
    );
  }

  try {
    await connectDB();

    if (!Array.isArray(perfumes) || perfumes.length === 0) {
      return NextResponse.json(
        { error: "No perfumes found in the catalog." },
        { status: 400 }
      );
    }

    const operations = perfumes.map((perfume) => {
      if (
        !perfume.id ||
        !perfume.name ||
        !["men", "women", "unisex"].includes(perfume.category)
      ) {
        throw new Error(`Invalid product data: ${perfume.name || "Unknown"}`);
      }

      return {
        updateOne: {
          filter: { id: perfume.id },
          update: {
            $set: {
              id: perfume.id,
              name: perfume.name,
              category: perfume.category,
              signature: Boolean(perfume.signature),
              popularity: Number(perfume.popularity) || 0,
              description: perfume.description,
              shortDescription: perfume.shortDescription || "",
              price: parsePrice(perfume.price),
              images: perfume.images || [],
              scent: perfume.scent,
              notes: perfume.notes,
            },
          },
          upsert: true,
        },
      };
    });

    const result = await Product.bulkWrite(operations);

    return NextResponse.json({
      success: true,
      message: "Perfumes imported successfully.",
      totalProducts: perfumes.length,
      inserted: result.upsertedCount,
      updated: result.modifiedCount,
    });
  } catch (error) {
    console.error("Product seeding error:", error);

    return NextResponse.json(
      { error: error.message || "Unable to import perfumes." },
      { status: 500 }
    );
  }
}