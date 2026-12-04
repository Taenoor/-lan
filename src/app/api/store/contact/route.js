import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import StoreSettings from "@/app/models/StoreSettings";

export async function GET() {
  try {
    await connectDB();

    const settings = await StoreSettings.findOne().lean();

    return NextResponse.json({
      success: true,
      contact: {
        email: settings?.email || "",
        phone: settings?.phone || "",
        whatsapp: settings?.whatsapp || "",
        address: settings?.address || "",
        instagram: settings?.instagram || "",
        pinterest: settings?.pinterest || "",
      },
    });
  } catch (error) {
    console.error("Public contact settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load contact information.",
      },
      { status: 500 }
    );
  }
}