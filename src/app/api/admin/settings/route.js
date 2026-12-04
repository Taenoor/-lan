import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "@/app/lib/mongodb";
import User from "@/app/models/User";
import StoreSettings from "@/app/models/StoreSettings";

async function verifyAdmin() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("elan_session")?.value;

    if (!token) return null;

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) return null;

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      typeof decoded.iat !== "number"
    ) {
      return null;
    }

    await connectDB();

    const admin = await User.findById(decoded.sub)
      .select("_id role passwordChangedAt");

    if (!admin || admin.role !== "admin") return null;

    if (
      admin.passwordChangedAt &&
      decoded.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)
    ) {
      return null;
    }

    return admin;
  } catch {
    return null;
  }
}

const defaultSettings = {
  storeName: "Élan",
  email: "",
  phone: "",
  whatsapp: "",
  address: "",
  instagram: "",
  pinterest: "",
  supportStart: "09:00",
  supportEnd: "17:00",
  supportTimezone: "Asia/Karachi",
  afterHoursNotice: true,
  notifications: true,
  notifyNewRegistrations: true,
  notifyNewOrders: true,
  notifyAccountDeletions: true,
};

function validTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export async function GET() {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const settings = await StoreSettings.findOne().lean();

    return NextResponse.json({
      success: true,
      settings: {
        ...defaultSettings,
        ...(settings || {}),
        storeName: "Élan",
      },
    });
  } catch (error) {
    console.error("Settings GET error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load store settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!validTime(body.supportStart) || !validTime(body.supportEnd)) {
      return NextResponse.json(
        { success: false, message: "Please select valid support hours." },
        { status: 400 }
      );
    }

    if (body.supportStart === body.supportEnd) {
      return NextResponse.json(
        {
          success: false,
          message: "Opening and closing times cannot be the same.",
        },
        { status: 400 }
      );
    }

    const notificationFields = [
      "notifications",
      "afterHoursNotice",
      "notifyNewRegistrations",
      "notifyNewOrders",
      "notifyAccountDeletions",
    ];

    if (
      notificationFields.some(
        (field) =>
          typeof body[field] !== "boolean" &&
          !(
            field.startsWith("notify") &&
            body[field] === undefined
          )
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid notification setting." },
        { status: 400 }
      );
    }

    const settings = await StoreSettings.findOneAndUpdate(
      {},
      {
        $set: {
          storeName: "Élan",
          email,
          phone: String(body.phone || "").trim(),
          whatsapp: String(body.whatsapp || "").trim(),
          address: String(body.address || "").trim(),
          instagram: String(body.instagram ?? "").trim(),
          pinterest: String(body.pinterest ?? "").trim(),
          supportStart: body.supportStart,
          supportEnd: body.supportEnd,
          supportTimezone: "Asia/Karachi",
          afterHoursNotice: body.afterHoursNotice,
          notifications: body.notifications,
          ...(body.notifyNewRegistrations !== undefined && {
            notifyNewRegistrations: body.notifyNewRegistrations,
          }),
          ...(body.notifyNewOrders !== undefined && {
            notifyNewOrders: body.notifyNewOrders,
          }),
          ...(body.notifyAccountDeletions !== undefined && {
            notifyAccountDeletions: body.notifyAccountDeletions,
          }),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    return NextResponse.json({
      success: true,
      message: "Store settings updated successfully.",
      settings: {
        ...defaultSettings,
        ...settings,
        storeName: "Élan",
      },
    });
  } catch (error) {
    console.error("Settings PUT error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update store settings." },
      { status: 500 }
    );
  }
}