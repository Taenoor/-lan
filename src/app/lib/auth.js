import jwt from "jsonwebtoken";
import connectDB from "./mongodb";
import User from "../models/User";

export async function getAuthenticatedUser(request) {
  try {
    const token = request.cookies.get("elan_session")?.value;

    if (!token) {
      return null;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
      throw new Error("Invalid JWT configuration.");
    }

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string"
    ) {
      return null;
    }

    await connectDB();

    const user = await User.findById(decoded.sub)
      .select("name email role passwordChangedAt")
      .lean();

    if (!user) {
      return null;
    }

    if (
      user.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat <= Math.floor(user.passwordChangedAt.getTime() / 1000)
      )
    ) {
      return null;
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role || "user",
    };
  } catch (error) {
    if (
      error.name !== "JsonWebTokenError" &&
      error.name !== "TokenExpiredError"
    ) {
      console.error("Authentication error:", error);
    }

    return null;
  }
}

export async function requireAdmin(request) {
  const user = await getAuthenticatedUser(request);

  if (!user) {
    return {
      authorized: false,
      status: 401,
      user: null,
    };
  }

  if (user.role !== "admin") {
    return {
      authorized: false,
      status: 403,
      user,
    };
  }

  return {
    authorized: true,
    status: 200,
    user,
  };
}