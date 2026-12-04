import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Product from "@/app/models/Product";
import perfumes from "@/app/Data/perfumes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
      { success: false, error: "This endpoint is only available in development." },
      { status: 403 }
    );
  }

  try {
    await connectDB();

    if (!Array.isArray(perfumes) || perfumes.length === 0) {
      return NextResponse.json(
        { success: false, error: "No perfumes found in the catalog." },
        { status: 400 }
      );
    }

    const productIds = new Set();

    const operations = perfumes.map((perfume) => {
      if (
        !perfume.id ||
        !perfume.name ||
        !["men", "women", "unisex"].includes(perfume.category)
      ) {
        throw new Error(
          `Invalid product data: ${perfume.name || "Unknown"}`
        );
      }

      if (productIds.has(perfume.id)) {
        throw new Error(`Duplicate product ID: ${perfume.id}`);
      }

      productIds.add(perfume.id);

      if (
        !Array.isArray(perfume.images) ||
        perfume.images.length === 0
      ) {
        throw new Error(`Missing images for product: ${perfume.name}`);
      }

      const invalidImage = perfume.images.find(
        (image) =>
          typeof image !== "string" ||
          !image.startsWith("/products/") ||
          !image.toLowerCase().endsWith(".webp")
      );

      if (invalidImage) {
        throw new Error(
          `Invalid WebP image path for ${perfume.name}: ${invalidImage}`
        );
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
              longDescription: perfume.longDescription || "",
              price: parsePrice(perfume.price),
              images: perfume.images,
              scent: perfume.scent || "",
              notes: perfume.notes || {},
            },
          },
          upsert: true,
        },
      };
    });

    const result = await Product.bulkWrite(operations, {
      ordered: true,
    });

    return NextResponse.json({
      success: true,
      message: "Products and WebP image paths synchronized successfully.",
      totalProducts: perfumes.length,
      inserted: result.upsertedCount,
      modified: result.modifiedCount,
      matched: result.matchedCount,
      imageFormat: "webp",
    });
  } catch (error) {
    console.error("Product seeding error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Unable to synchronize products.",
      },
      { status: 500 }
    );
  }
}