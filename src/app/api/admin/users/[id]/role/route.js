import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/mongodb";
import User from "../../../../../models/User";
import { requireAdmin } from "../../../../../lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rejectCrossOrigin(request) {
  const origin = request.headers.get("origin");
  return !origin || origin !== request.nextUrl.origin;
}

export async function PATCH(request, { params }) {
  if (rejectCrossOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Invalid request origin." },
      { status: 403 }
    );
  }

  const auth = await requireAdmin(request);

  if (!auth.authorized) {
    return NextResponse.json(
      { success: false, message: "Admin access required." },
      { status: auth.status }
    );
  }

  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      !["user", "admin"].includes(body.role)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid role." },
        { status: 400 }
      );
    }

    if (id === auth.user.id) {
      return NextResponse.json(
        { success: false, message: "You cannot change your own admin role." },
        { status: 403 }
      );
    }

    await connectDB();

    const target = await User.findById(id).select("name email role");

    if (!target) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 }
      );
    }

    const currentRole = target.role || "user";

    if (currentRole === body.role) {
      return NextResponse.json({
        success: true,
        message: "User already has this role.",
        user: {
          id: target._id.toString(),
          name: target.name,
          email: target.email,
          role: currentRole,
        },
      });
    }

    if (currentRole === "admin" && body.role === "user") {
      const adminCount = await User.countDocuments({ role: "admin" });

      if (adminCount <= 1) {
        return NextResponse.json(
          {
            success: false,
            message: "The last administrator cannot be demoted.",
          },
          { status: 409 }
        );
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: { role: body.role } },
      { new: true, runValidators: true }
    ).select("name email role");

    if (!updatedUser || updatedUser.role !== body.role) {
      throw new Error("Role update could not be verified.");
    }

    return NextResponse.json({
      success: true,
      message: "User role updated successfully.",
      user: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("Admin role update error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update user role." },
      { status: 500 }
    );
  }
}