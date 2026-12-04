import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { Resend } from "resend";
import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import PasswordResetToken from "../../../models/PasswordResetToken";

export const runtime = "nodejs";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_EXPIRY = 15 * 60 * 1000;
const EMAIL_COOLDOWN = 60 * 1000;

const genericResponse = () =>
  NextResponse.json({
    success: true,
    message:
      "If an account exists with that email, a password reset link will be sent shortly.",
  });

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function escapeHtml(value) {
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

export async function POST(request) {
  let createdTokenId = null;

  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (
      !email ||
      email.length > 254 ||
      !EMAIL_REGEX.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    const apiKey = process.env.RESEND_API_KEY;

    if (!appUrl || !apiKey) {
      console.error("Password reset email configuration is missing.");

      return NextResponse.json(
        { success: false, message: "Unable to process your request." },
        { status: 500 }
      );
    }

    const parsedAppUrl = new URL(appUrl);

    if (
      parsedAppUrl.protocol !== "https:" &&
      !(process.env.NODE_ENV !== "production" &&
        parsedAppUrl.hostname === "localhost")
    ) {
      throw new Error("Invalid application URL configuration.");
    }

    await connectDB();

    const user = await User.findOne({ email }).select("_id name email");

    if (!user) {
      return genericResponse();
    }

    const recentToken = await PasswordResetToken.findOne({
      userId: user._id,
      createdAt: { $gt: new Date(Date.now() - EMAIL_COOLDOWN) },
    }).select("_id");

    if (recentToken) {
      return genericResponse();
    }

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);

    await PasswordResetToken.deleteMany({
      userId: user._id,
    });

    const resetToken = await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + TOKEN_EXPIRY),
    });

    createdTokenId = resetToken._id;

    const resetUrl = new URL(
      `/reset-password/${rawToken}`,
      parsedAppUrl.origin
    ).toString();

    const resend = new Resend(apiKey);

    const safeName = escapeHtml(user.name || "there");

    const { error } = await resend.emails.send({
      from: "Élan <onboarding@resend.dev>",
      to: [user.email],
      subject: "Reset your Élan password",
      text: `Hello ${user.name || "there"},

We received a request to reset your Élan password.

Use this link to choose a new password:
${resetUrl}

This link expires in 15 minutes and can only be used once.

If you did not request this, you can safely ignore this email.`,
      html: `
        <div style="font-family:Arial,sans-serif;background:#f3f1ea;padding:40px 20px;color:#302f27;">
          <div style="max-width:520px;margin:auto;background:#ffffff;padding:40px;border-radius:18px;">
            <p style="font-size:11px;letter-spacing:2px;color:#888a70;">ÉLAN</p>
            <h1 style="font-family:Georgia,serif;font-weight:400;font-size:30px;">Reset your password</h1>
            <p style="font-size:14px;line-height:1.8;">Hello ${safeName},</p>
            <p style="font-size:14px;line-height:1.8;">We received a request to reset your Élan account password. Click below to choose a new one.</p>
            <a href="${resetUrl}" style="display:inline-block;margin:20px 0;background:#34362a;color:#ffffff;text-decoration:none;padding:15px 24px;border-radius:9px;font-size:13px;">Reset my password</a>
            <p style="font-size:12px;line-height:1.8;color:#89857b;">This link expires in 15 minutes and can only be used once.</p>
            <p style="font-size:12px;line-height:1.8;color:#89857b;">If you did not request this, you can safely ignore this email.</p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Password reset email delivery failed:", error);

      await PasswordResetToken.deleteOne({
        _id: createdTokenId,
      });

      return genericResponse();
    }

    return genericResponse();
  } catch (error) {
    console.error("Forgot password error:", error);

    if (createdTokenId) {
      await PasswordResetToken.deleteOne({
        _id: createdTokenId,
      }).catch(() => {});
    }

    return NextResponse.json(
      { success: false, message: "Unable to process your request. Please try again." },
      { status: 500 }
    );
  }
}