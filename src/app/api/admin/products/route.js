import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/app/lib/mongodb";
import User from "@/app/models/User";
import Product from "@/app/models/Product";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function verifyAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("elan_session")?.value;

  if (!token) {
    return { error: "Authentication required.", status: 401 };
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    return { error: "Authentication configuration error.", status: 500 };
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
  } catch {
    return { error: "Invalid or expired session.", status: 401 };
  }

  if (
    !decoded ||
    typeof decoded.sub !== "string" ||
    typeof decoded.iat !== "number"
  ) {
    return { error: "Invalid session.", status: 401 };
  }

  await connectDB();

  const admin = await User.findById(decoded.sub)
    .select("role passwordChangedAt")
    .lean();

  if (!admin || admin.role !== "admin") {
    return { error: "Admin access required.", status: 403 };
  }

  if (
    admin.passwordChangedAt &&
    decoded.iat < admin.passwordChangedAt.getTime() / 1000
  ) {
    return {
      error: "Your session has expired. Please log in again.",
      status: 401,
    };
  }

  return { admin };
}

function response(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

function prepareProduct(body) {
  const price = Number(body.price);

  const popularity =
    body.popularity === "" ||
    body.popularity === undefined ||
    body.popularity === null
      ? 0
      : Number(body.popularity);

  if (
    typeof body.id !== "string" ||
    !body.id.trim() ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    !["men", "women", "unisex"].includes(body.category) ||
    typeof body.description !== "string" ||
    !body.description.trim() ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(popularity) ||
    popularity < 0
  ) {
    return {
      error: "Please provide valid product details.",
    };
  }

  if (
    body.images !== undefined &&
    (!Array.isArray(body.images) ||
      body.images.some(
        (image) => typeof image !== "string" || !image.trim()
      ))
  ) {
    return {
      error: "Product images must be valid image paths.",
    };
  }

  let notes = body.notes ?? null;

  if (notes !== null) {
    if (
      typeof notes !== "object" ||
      Array.isArray(notes) ||
      !["top", "heart", "base"].every(
        (key) =>
          Array.isArray(notes[key]) &&
          notes[key].every((note) => typeof note === "string")
      )
    ) {
      return {
        error:
          "Fragrance Notes must contain valid JSON with top, heart and base arrays.",
      };
    }
  }

  return {
    data: {
      id: body.id.trim(),
      name: body.name.trim(),
      category: body.category,
      signature: Boolean(body.signature),
      popularity,
      description: body.description.trim(),
      shortDescription:
        typeof body.shortDescription === "string"
          ? body.shortDescription.trim()
          : "",
      longDescription:
        typeof body.longDescription === "string"
          ? body.longDescription.trim()
          : "",
      price,
      images: body.images || [],
      notes,
    },
  };
}

function formatProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    signature: product.signature,
    popularity: product.popularity,
    description: product.description,
    shortDescription: product.shortDescription || "",
    longDescription: product.longDescription || "",
    price: product.price,
    images: product.images || [],
    notes: product.notes || null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export async function GET() {
  try {
    const auth = await verifyAdmin();

    if (auth.error) {
      return response(
        { success: false, message: auth.error },
        auth.status
      );
    }

    const products = await Product.find({})
      .sort({ createdAt: -1 })
      .lean();

    return response({
      success: true,
      products: products.map(formatProduct),
    });
  } catch (error) {
    console.error("Admin products GET error:", error);

    return response(
      { success: false, message: "Unable to fetch products." },
      500
    );
  }
}

export async function POST(request) {
  try {
    const auth = await verifyAdmin();

    if (auth.error) {
      return response(
        { success: false, message: auth.error },
        auth.status
      );
    }

    const body = await request.json();
    const prepared = prepareProduct(body);

    if (prepared.error) {
      return response(
        { success: false, message: prepared.error },
        400
      );
    }

    const data = prepared.data;

    const existingProduct = await Product.findOne({
      $or: [{ id: data.id }, { name: data.name }],
    }).lean();

    if (existingProduct) {
      return response(
        {
          success: false,
          message: "A product with this ID or name already exists.",
        },
        409
      );
    }

    const product = await Product.create(data);

    return response(
      {
        success: true,
        message: "Product created successfully.",
        product: formatProduct(product),
      },
      201
    );
  } catch (error) {
    console.error("Admin products POST error:", error);

    if (error.code === 11000) {
      return response(
        {
          success: false,
          message: "A product with this ID or name already exists.",
        },
        409
      );
    }

    return response(
      { success: false, message: "Unable to create product." },
      500
    );
  }
}

export async function PUT(request) {
  try {
    const auth = await verifyAdmin();

    if (auth.error) {
      return response(
        { success: false, message: auth.error },
        auth.status
      );
    }

    const body = await request.json();
    const prepared = prepareProduct(body);

    if (prepared.error) {
      return response(
        { success: false, message: prepared.error },
        400
      );
    }

    const data = prepared.data;

    const duplicate = await Product.findOne({
      id: { $ne: data.id },
      name: data.name,
    }).lean();

    if (duplicate) {
      return response(
        {
          success: false,
          message: "Another product already uses this name.",
        },
        409
      );
    }

    const updatedProduct = await Product.findOneAndUpdate(
      { id: data.id },
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!updatedProduct) {
      return response(
        { success: false, message: "Product not found." },
        404
      );
    }

    return response({
      success: true,
      message: "Product updated successfully.",
      product: formatProduct(updatedProduct),
    });
  } catch (error) {
    console.error("Admin products PUT error:", error);

    if (error.code === 11000) {
      return response(
        {
          success: false,
          message: "A product with this ID or name already exists.",
        },
        409
      );
    }

    return response(
      { success: false, message: "Unable to update product." },
      500
    );
  }
}

export async function DELETE(request) {
  try {
    const auth = await verifyAdmin();

    if (auth.error) {
      return response(
        { success: false, message: auth.error },
        auth.status
      );
    }

    const body = await request.json();
    const id = typeof body.id === "string" ? body.id.trim() : "";

    if (!id) {
      return response(
        { success: false, message: "Product ID is required." },
        400
      );
    }

    const product = await Product.findOneAndDelete({ id });

    if (!product) {
      return response(
        { success: false, message: "Product not found." },
        404
      );
    }

    return response({
      success: true,
      message: "Product deleted successfully.",
      id: product.id,
    });
  } catch (error) {
    console.error("Admin products DELETE error:", error);

    return response(
      { success: false, message: "Unable to delete product." },
      500
    );
  }
}