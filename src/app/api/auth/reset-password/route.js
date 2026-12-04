import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import PasswordResetToken from "../../../models/PasswordResetToken";

export const runtime = "nodejs";

const MAX_PASSWORD_BYTES = 72;
const MIN_PASSWORD_LENGTH = 8;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const token =
      typeof body.token === "string" ? body.token : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        {
          success: false,
          message: "This reset link is invalid or has expired.",
        },
        { status: 400 }
      );
    }

    if (
      password.length < MIN_PASSWORD_LENGTH ||
      Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your password must contain at least 8 characters and cannot exceed 72 bytes.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const tokenHash = hashToken(token);
    const hashedPassword = await bcrypt.hash(password, 12);

    const session = await mongoose.startSession();

    let outcome = "invalid";

    try {
      await session.withTransaction(async () => {
        const resetToken = await PasswordResetToken.findOneAndUpdate(
          {
            tokenHash,
            usedAt: null,
            expiresAt: { $gt: new Date() },
          },
          {
            $set: { usedAt: new Date() },
          },
          {
            new: true,
            session,
          }
        );

        if (!resetToken) {
          outcome = "invalid";
          return;
        }

        const user = await User.findById(resetToken.userId)
          .select("_id")
          .session(session);

        if (!user) {
          await PasswordResetToken.deleteMany(
            { userId: resetToken.userId },
            { session }
          );

          outcome = "invalid";
          return;
        }

        const updateResult = await User.updateOne(
          { _id: user._id },
          {
            $set: {
              password: hashedPassword,
              passwordChangedAt: new Date(Date.now() - 1000),
            },
          },
          { session }
        );

        if (updateResult.matchedCount !== 1) {
          throw new Error("Password reset user update failed.");
        }

        await PasswordResetToken.deleteMany(
          { userId: user._id },
          { session }
        );

        outcome = "success";
      });
    } finally {
      await session.endSession();
    }

    if (outcome !== "success") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Your password has been changed successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}