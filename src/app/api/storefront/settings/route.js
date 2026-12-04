import { NextResponse } from "next/server";
import connectDB from "@/app/lib/mongodb";
import StoreSettings from "@/app/models/StoreSettings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const settings = await StoreSettings.findOne().lean();

    return NextResponse.json(
      {
        success: true,
        settings: {
          instagram: settings?.instagram || "",
          pinterest: settings?.pinterest || "",
          supportStart: settings?.supportStart || "09:00",
          supportEnd: settings?.supportEnd || "17:00",
          supportTimezone: settings?.supportTimezone || "Asia/Karachi",
          afterHoursNotice: settings?.afterHoursNotice ?? true,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public store settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load public store settings.",
      },
      { status: 500 }
    );
  }
}