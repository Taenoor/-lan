import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";

export const runtime = "nodejs";

const MAX_PASSWORD_BYTES = 72;

function clearSessionCookie(response) {
  response.cookies.set("elan_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function POST(request) {
  try {
    const token = request.cookies.get("elan_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please log in again." },
        { status: 401 }
      );
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      console.error("JWT_SECRET is missing or too short.");

      return NextResponse.json(
        { success: false, message: "Server configuration error." },
        { status: 500 }
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      return clearSessionCookie(
        NextResponse.json(
          {
            success: false,
            message: "Your session has expired. Please log in again.",
          },
          { status: 401 }
        )
      );
    }

    if (
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string"
    ) {
      return clearSessionCookie(
        NextResponse.json(
          { success: false, message: "Invalid session. Please log in again." },
          { status: 401 }
        )
      );
    }

    await connectDB();

    const user = await User.findById(decoded.sub)
      .select("name email password passwordChangedAt role");

    if (!user) {
      return clearSessionCookie(
        NextResponse.json(
          {
            success: false,
            message: "Account not found. Please log in again.",
          },
          { status: 401 }
        )
      );
    }

    if (
      user.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
      )
    ) {
      return clearSessionCookie(
        NextResponse.json(
          {
            success: false,
            message: "Your session is no longer valid. Please log in again.",
          },
          { status: 401 }
        )
      );
    }

    if (typeof user.password !== "string" || !user.password) {
      console.error(
        "Change password: Password hash is missing for user:",
        user._id
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Your saved password could not be verified. Please contact support.",
        },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const newPassword =
      typeof body.newPassword === "string"
        ? body.newPassword
        : "";

    if (
      !currentPassword ||
      !newPassword ||
      newPassword.length < 8 ||
      Buffer.byteLength(currentPassword, "utf8") > MAX_PASSWORD_BYTES ||
      Buffer.byteLength(newPassword, "utf8") > MAX_PASSWORD_BYTES
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Enter your current password and a new password of at least 8 characters.",
        },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your new password must be different from your current password.",
        },
        { status: 400 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Your current password is incorrect.",
        },
        { status: 400 }
      );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date(Date.now() - 1000);

    await user.save();

    const response = NextResponse.json({
      success: true,
      message:
        "Your password has been updated successfully. Please log in again.",
    });

    return clearSessionCookie(response);
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}