import { NextResponse } from "next/server";
import { cookies } from "next/headers";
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

function unauthorized(message) {
  return clearSessionCookie(
    NextResponse.json(
      { success: false, message },
      { status: 401 }
    )
  );
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const password =
      body && typeof body.password === "string" ? body.password : "";

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      console.error("JWT_SECRET is missing or too short.");

      return NextResponse.json(
        { success: false, message: "Server configuration error." },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("elan_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Your session has expired. Please log in again." },
        { status: 401 }
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      return unauthorized(
        "Your session is invalid. Please log in again."
      );
    }

    if (!decoded || typeof decoded.sub !== "string") {
      return unauthorized(
        "Your session is invalid. Please log in again."
      );
    }

    await connectDB();

    const user = await User.findById(decoded.sub)
      .select("+password +role +email +name +passwordChangedAt");

    if (!user) {
      return unauthorized(
        "Account not found. Please log in again."
      );
    }

    if (
      user.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat < user.passwordChangedAt.getTime() / 1000
      )
    ) {
      return unauthorized(
        "Your session is no longer valid. Please log in again."
      );
    }

    if (user.role === "admin") {
      if (
        !password ||
        Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
      ) {
        return NextResponse.json(
          { success: false, message: "Please enter your current password." },
          { status: 400 }
        );
      }

      const passwordMatches = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatches) {
        return NextResponse.json(
          { success: false, message: "Incorrect password. Please try again." },
          { status: 401 }
        );
      }
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });

    return clearSessionCookie(response);
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}