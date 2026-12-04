import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt from "jsonwebtoken";
import connectDB from "../../lib/mongodb";
import User from "../../models/User";
import AnalyticsDashboard from "./AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("elan_session")?.value;

  if (!token) {
    redirect("/login");
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    redirect("/login");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
  } catch {
    redirect("/login");
  }

  if (
    !decoded ||
    typeof decoded.sub !== "string" ||
    typeof decoded.iat !== "number"
  ) {
    redirect("/login");
  }

  await connectDB();

  const admin = await User.findById(decoded.sub)
    .select("name email role passwordChangedAt")
    .lean();

  if (!admin || admin.role !== "admin") {
    redirect("/login");
  }

  if (
    admin.passwordChangedAt &&
    decoded.iat < admin.passwordChangedAt.getTime() / 1000
  ) {
    redirect("/login");
  }

  return (
    <AnalyticsDashboard
      admin={{
        name: admin.name,
        email: admin.email,
      }}
    />
  );
}