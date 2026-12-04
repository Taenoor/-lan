import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

function unauthorized(message = "You are not logged in.") {
  return NextResponse.json(
    {
      success: false,
      user: null,
      message,
    },
    {
      status: 401,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

export async function GET(request) {
  try {
    const token = request.cookies.get("elan_session")?.value;

    if (!token) {
      return unauthorized();
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.json(
        {
          success: false,
          message: "Server configuration error.",
        },
        {
          status: 500,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      return clearSessionCookie(
        unauthorized("Your session is invalid or expired.")
      );
    }

    if (
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string"
    ) {
      return clearSessionCookie(
        unauthorized("Your session is invalid.")
      );
    }

    await connectDB();

    const user = await User.findOne({
      _id: decoded.sub,
    })
      .select("name email role passwordChangedAt")
      .lean();

    if (!user) {
      return clearSessionCookie(
        unauthorized("Your account could not be found.")
      );
    }

    if (
      user.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat < user.passwordChangedAt.getTime() / 1000
      )
    ) {
      return clearSessionCookie(
        unauthorized("Your session is no longer valid. Please log in again.")
      );
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role || "user",
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error) {
    console.error("Session check error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to check your session.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}