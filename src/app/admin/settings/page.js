import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import connectDB from "../../lib/mongodb";
import User from "../../models/User";
import SettingsDashboard from "./SettingsDashboard";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("elan_session")?.value;

  if (!token) {
    redirect("/account");
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    redirect("/account");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
  } catch {
    redirect("/account");
  }

  if (
    !decoded ||
    typeof decoded.sub !== "string" ||
    typeof decoded.iat !== "number"
  ) {
    redirect("/account");
  }

  await connectDB();

  const admin = await User.findById(decoded.sub)
    .select("name email role passwordChangedAt")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/");
  }

  if (
    admin.passwordChangedAt &&
    decoded.iat < admin.passwordChangedAt.getTime() / 1000
  ) {
    redirect("/account");
  }

  return (
    <SettingsDashboard
      admin={{
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
      }}
    />
  );
}