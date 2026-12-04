import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import StoreSettings from "../../../models/StoreSettings";
import { sendEmail } from "../../../lib/sendEmail";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

async function sendAccountDeletionNotification(user) {
  try {
    const settings = await StoreSettings.findOne()
      .select("email notifications notifyAccountDeletions")
      .lean();

    if (
      !settings ||
      !settings.notifications ||
      !settings.notifyAccountDeletions ||
      !settings.email
    ) {
      return;
    }

    const customerName = user.name || "Customer";
    const customerEmail = user.email || "Not available";
    const deletedAt = new Date().toLocaleString("en-PK", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Karachi",
    });

    await sendEmail({
      to: settings.email,
      subject: "Élan | Customer Account Deleted",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; color: #292725;">
          <h2 style="color: #68764B;">Élan</h2>
          <h3>Customer Account Deleted</h3>
          <p>A customer has successfully deleted their Élan account.</p>

          <div style="background: #F4F3EF; padding: 20px; border-radius: 10px;">
            <p><strong>Customer name:</strong> ${escapeHtml(customerName)}</p>
            <p><strong>Email address:</strong> ${escapeHtml(customerEmail)}</p>
            <p><strong>Deletion date:</strong> ${escapeHtml(deletedAt)}</p>
          </div>

          <p style="margin-top: 25px; color: #777;">
            This is an automated notification from your Élan store.
          </p>
        </div>
      `,
      text: `
Élan - Customer Account Deleted

A customer has successfully deleted their Élan account.

Customer name: ${customerName}
Email address: ${customerEmail}
Deletion date: ${deletedAt}

This is an automated notification from your Élan store.
      `,
    });
  } catch (error) {
    console.error("Account deletion notification failed:", error);
  }
}

export async function POST(request) {
  try {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication is temporarily unavailable.",
        },
        { status: 500 }
      );
    }

    const token = request.cookies.get("elan_session")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to continue.",
        },
        { status: 401 }
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      const response = NextResponse.json(
        {
          success: false,
          message: "Your session has expired. Please log in again.",
        },
        { status: 401 }
      );

      response.cookies.set("elan_session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      !decoded.sub
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Your session is invalid. Please log in again.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const currentPassword = body.currentPassword;
    const confirmation = body.confirmation;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      Buffer.byteLength(currentPassword, "utf8") > 72
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter your current password to continue.",
        },
        { status: 400 }
      );
    }

    if (confirmation !== "DELETE") {
      return NextResponse.json(
        {
          success: false,
          message: 'Type "DELETE" to confirm account deletion.',
        },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findById(decoded.sub)
      .select("+password passwordChangedAt");

    if (!user) {
      const response = NextResponse.json(
        {
          success: false,
          message: "This account no longer exists.",
        },
        { status: 404 }
      );

      response.cookies.set("elan_session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    if (
      user.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Your session has expired. Please log in again.",
        },
        { status: 401 }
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

    const deletedUser = {
      name: user.name,
      email: user.email,
    };

    await User.deleteOne({ _id: user._id });

    await sendAccountDeletionNotification(deletedUser);

    const response = NextResponse.json({
      success: true,
      message: "Your Élan account has been deleted.",
    });

    response.cookies.set("elan_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Account deletion error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}