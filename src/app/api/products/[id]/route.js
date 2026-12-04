import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Product from "@/app/models/Product";

export const runtime = "nodejs";

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string" || id.length > 100) {
      return NextResponse.json(
        { error: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findOne({ id })
      .select(
        "id name category signature popularity description shortDescription longDescription price images scent notes -_id"
      )
      .lean();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        product,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=120",
        },
      }
    );
  } catch (error) {
    console.error("Product details API error:", error);

    return NextResponse.json(
      { error: "Unable to fetch product." },
      { status: 500 }
    );
  }
}