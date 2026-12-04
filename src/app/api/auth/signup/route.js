import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import StoreSettings from "@/app/models/StoreSettings";
import { sendEmail } from "@/app/lib/sendEmail";

export const runtime = "nodejs";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function sendRegistrationNotification(user) {
  try {
    const settings = await StoreSettings.findOne()
      .select("email notifications notifyNewRegistrations")
      .lean();

    if (
      !settings ||
      !settings.notifications ||
      !settings.notifyNewRegistrations ||
      !settings.email
    ) {
      return;
    }

    const name = escapeHtml(user.name);
    const email = escapeHtml(user.email);

    await sendEmail({
      to: settings.email,
      subject: "New Customer Registration | Élan",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; color: #292725;">
          <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 30px;">
            Élan
          </h1>
          <div style="height: 1px; background: #e5e2dc; margin: 24px 0;"></div>
          <p style="font-size: 12px; letter-spacing: 3px; color: #777;">
            CUSTOMER NOTIFICATION
          </p>
          <h2 style="font-family: Georgia, serif; font-weight: 400; font-size: 25px;">
            A New Customer Has Registered
          </h2>
          <p style="font-size: 15px; line-height: 1.7; color: #666;">
            A new customer has successfully created an account at Élan.
          </p>
          <div style="background: #f4f3ef; padding: 22px; margin-top: 24px;">
            <p style="margin: 0 0 12px;">
              <strong>Customer Name:</strong> ${name}
            </p>
            <p style="margin: 0;">
              <strong>Email Address:</strong> ${email}
            </p>
          </div>
          <p style="font-size: 12px; color: #888; margin-top: 30px;">
            This is an automated notification from your Élan store.
          </p>
        </div>
      `,
      text: `New customer registration at Élan.\n\nCustomer Name: ${user.name}\nEmail Address: ${user.email}`,
    });
  } catch {
    console.error("New customer registration email notification failed.");
  }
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

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!name || name.length > 80) {
      return NextResponse.json(
        {
          success: false,
          message: "Name is required and must be 80 characters or fewer.",
        },
        { status: 400 }
      );
    }

    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must be at least 8 characters and no more than 72 bytes.",
        },
        { status: 400 }
      );
    }

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      console.error("JWT_SECRET is missing or too short.");

      return NextResponse.json(
        { success: false, message: "Server configuration error." },
        { status: 500 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email })
      .select("_id")
      .lean();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to create an account with these details.",
        },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });

    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "15d", algorithm: "HS256" }
    );

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );

    response.cookies.set("elan_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    await sendRegistrationNotification(user);

    return response;
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to create an account with these details.",
        },
        { status: 409 }
      );
    }

    console.error("Signup error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}