import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import { sendEmail } from "@/app/lib/sendEmail";
import StoreSettings from "@/app/models/StoreSettings";

export const runtime = "nodejs";

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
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
  try {
    const origin = request.headers.get("origin");

    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json(
        { success: false, message: "Invalid request origin." },
        { status: 403 }
      );
    }

    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { success: false, message: "Invalid request format." },
        { status: 415 }
      );
    }

    const body = await request.json();

    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const name = clean(body.name, 100);
    const email = clean(body.email, 254).toLowerCase();
    const subject = clean(body.subject, 150);
    const message = clean(body.message, 5000);

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, message: "Please complete all fields." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { success: false, message: "Your message is too short." },
        { status: 400 }
      );
    }

    await connectDB();

    const settings = await StoreSettings.findOne()
      .select("email")
      .lean();

    if (!settings?.email) {
      return NextResponse.json(
        {
          success: false,
          message: "The store contact email is not configured.",
        },
        { status: 503 }
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

    await sendEmail({
      to: settings.email,
      subject: `New Contact Message | ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #222; max-width: 600px; margin: auto; padding: 30px;">
          <h2 style="font-family: Georgia, serif; font-weight: 400;">New message from Élan</h2>
          <p>You have received a new message through your website contact form.</p>
          <hr style="border: 0; border-top: 1px solid #ddd; margin: 24px 0;" />
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <p><strong>Message:</strong></p>
          <p style="line-height: 1.7;">${safeMessage}</p>
          <hr style="border: 0; border-top: 1px solid #ddd; margin: 24px 0;" />
          <p style="font-size: 12px; color: #888;">Sent through the Élan website contact form.</p>
        </div>
      `,
      text: `
New message from Élan

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
      `,
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully. Soon, our team will get back to you.",
    });
  } catch (error) {
    console.error("Contact message error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "We couldn't send your message. Please try again later.",
      },
      { status: 500 }
    );
  }
}