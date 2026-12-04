import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import Product from "@/app/models/Product";

export const runtime = "nodejs";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim() || "";
    const sort = searchParams.get("sort");

    if (
      category &&
      !["men", "women", "unisex"].includes(category)
    ) {
      return NextResponse.json(
        { error: "Invalid category." },
        { status: 400 }
      );
    }

    if (search.length > 60) {
      return NextResponse.json(
        { error: "Search query is too long." },
        { status: 400 }
      );
    }

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.name = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }

    let sortOption = { createdAt: -1 };

    if (sort === "popular") {
      sortOption = { popularity: -1 };
    } else if (sort === "cheapest") {
      sortOption = { price: 1 };
    } else if (sort === "expensive") {
      sortOption = { price: -1 };
    }

    await connectDB();

    const products = await Product.find(filter)
      .select(
       "id name category signature popularity description shortDescription longDescription price images notes -_id"
      )
      .sort(sortOption)
      .limit(100)
      .lean();

    return NextResponse.json(
      {
        success: true,
        total: products.length,
        products,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=120",
        },
      }
    );
  } catch (error) {
    console.error("Products API error:", error);

    return NextResponse.json(
      { error: "Unable to fetch products." },
      { status: 500 }
    );
  }
}