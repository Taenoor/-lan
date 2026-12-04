import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import StoreOwnership from "../../../models/StoreOwnership";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorResponse(message, status = 400) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

async function getAuthenticatedAdmin(includePassword = false) {
  try {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) return null;

    const cookieStore = await cookies();
    const token = cookieStore.get("elan_session")?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      !decoded ||
      typeof decoded.sub !== "string" ||
      !mongoose.isValidObjectId(decoded.sub)
    ) {
      return null;
    }

    await connectDB();

    const selection = includePassword
      ? "name email role password passwordChangedAt"
      : "name email role passwordChangedAt";

    const admin = await User.findById(decoded.sub)
      .select(selection)
      .lean();

    if (!admin || admin.role !== "admin") return null;

    if (
      admin.passwordChangedAt &&
      (
        typeof decoded.iat !== "number" ||
        decoded.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)
      )
    ) {
      return null;
    }

    return admin;
  } catch {
    return null;
  }
}

async function getOwnership() {
  let ownership = await StoreOwnership.findOne({ key: "main" });

  if (ownership) return ownership;

  const initialOwnerId = process.env.ELAN_OWNER_ID;

  if (
    !initialOwnerId ||
    !mongoose.isValidObjectId(initialOwnerId)
  ) {
    throw new Error(
      "ELAN_OWNER_ID is missing or invalid in your environment settings."
    );
  }

  const initialOwner = await User.findById(initialOwnerId)
    .select("_id role")
    .lean();

  if (!initialOwner || initialOwner.role !== "admin") {
    throw new Error(
      "The configured original owner must be an administrator."
    );
  }

  try {
    ownership = await StoreOwnership.create({
      key: "main",
      ownerId: initialOwner._id,
    });
  } catch (error) {
    if (error.code !== 11000) throw error;

    ownership = await StoreOwnership.findOne({ key: "main" });
  }

  if (!ownership) {
    throw new Error("Unable to initialize store ownership.");
  }

  return ownership;
}

function validateSameOrigin(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!origin || !host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function validateTargetId(targetUserId) {
  return (
    typeof targetUserId === "string" &&
    mongoose.isValidObjectId(targetUserId)
  );
}

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();

    if (!admin) {
      return errorResponse("Unauthorized.", 401);
    }

    await connectDB();

    const ownership = await getOwnership();

    const members = await User.find({})
      .select("name email role createdAt")
      .sort({ createdAt: 1, _id: 1 })
      .limit(500)
      .lean();

    return NextResponse.json({
      success: true,
      currentAdminId: admin._id.toString(),
      ownerId: ownership.ownerId.toString(),
      members: members.map((member) => ({
        id: member._id.toString(),
        name: member.name,
        email: member.email,
        role: member.role,
        createdAt: member.createdAt,
        isOwner:
          member._id.toString() === ownership.ownerId.toString(),
      })),
    });
  } catch (error) {
    console.error("Team loading error:", error);

    return errorResponse(
      error.message || "Unable to load team members.",
      500
    );
  }
}

export async function POST(request) {
  if (!validateSameOrigin(request)) {
    return errorResponse("Invalid request origin.", 403);
  }

  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return errorResponse("Content type must be application/json.", 415);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid request body.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("Invalid request body.");
  }

  const { action, targetUserId } = body;

  if (
    typeof action !== "string" ||
    !["promote", "demote", "transferOwnership"].includes(action)
  ) {
    return errorResponse("Invalid team management action.");
  }

  if (!validateTargetId(targetUserId)) {
    return errorResponse("Invalid account selection.");
  }

  const admin = await getAuthenticatedAdmin(
    action === "transferOwnership"
  );

  if (!admin) {
    return errorResponse("Unauthorized.", 401);
  }

  if (targetUserId === admin._id.toString()) {
    return errorResponse(
      "You cannot change your own role using this action."
    );
  }

  try {
    await connectDB();

    const ownership = await getOwnership();

    const isOwner =
      ownership.ownerId.toString() === admin._id.toString();

    if (action === "promote") {
      const result = await User.updateOne(
        {
          _id: targetUserId,
          role: "user",
        },
        {
          $set: { role: "admin" },
        }
      );

      if (result.modifiedCount !== 1) {
        const target = await User.findById(targetUserId)
          .select("_id role")
          .lean();

        if (!target) {
          return errorResponse("Account not found.", 404);
        }

        if (target.role === "admin") {
          return errorResponse(
            "This account is already an administrator."
          );
        }

        return errorResponse(
          "The account could not be updated. Refresh and try again.",
          409
        );
      }

      return NextResponse.json({
        success: true,
        message: "Administrator access granted successfully.",
      });
    }

    if (action === "demote") {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          const currentOwnership = await StoreOwnership.findOne({
            key: "main",
          }).session(session);

          if (!currentOwnership) {
            throw new Error("Store ownership could not be verified.");
          }

          if (
            currentOwnership.ownerId.toString() === targetUserId
          ) {
            throw new Error(
              "The protected owner cannot be demoted by another administrator."
            );
          }

          const target = await User.findOne({
            _id: targetUserId,
            role: "admin",
          })
            .select("_id")
            .session(session)
            .lean();

          if (!target) {
            throw new Error(
              "This account is not an administrator or no longer exists."
            );
          }

          const adminCount = await User.countDocuments({
            role: "admin",
          }).session(session);

          if (adminCount <= 1) {
            throw new Error(
              "The last administrator cannot be demoted."
            );
          }

          const result = await User.updateOne(
            {
              _id: targetUserId,
              role: "admin",
            },
            {
              $set: { role: "user" },
            },
            { session }
          );

          if (result.modifiedCount !== 1) {
            throw new Error(
              "The account could not be updated. Refresh and try again."
            );
          }
        });
      } finally {
        await session.endSession();
      }

      return NextResponse.json({
        success: true,
        message: "Administrator access removed successfully.",
      });
    }

    if (action === "transferOwnership") {
      if (!isOwner) {
        return errorResponse(
          "Only the protected owner can transfer ownership.",
          403
        );
      }

      const { currentPassword, confirmation } = body;

      if (
        typeof currentPassword !== "string" ||
        currentPassword.length === 0 ||
        Buffer.byteLength(currentPassword, "utf8") > 72
      ) {
        return errorResponse("Enter your current password.");
      }

      if (confirmation !== "TRANSFER") {
        return errorResponse(
          "Ownership confirmation is incorrect."
        );
      }

      const passwordMatches = await bcrypt.compare(
        currentPassword,
        admin.password
      );

      if (!passwordMatches) {
        return errorResponse(
          "Your current password is incorrect.",
          403
        );
      }

      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          const currentOwnership = await StoreOwnership.findOne({
            key: "main",
          }).session(session);

          if (
            !currentOwnership ||
            currentOwnership.ownerId.toString() !==
              admin._id.toString()
          ) {
            throw new Error(
              "Ownership has changed. Refresh and try again."
            );
          }

          const target = await User.findById(targetUserId)
            .select("_id role")
            .session(session);

          if (!target) {
            throw new Error("Replacement account not found.");
          }

          const replacementResult = await User.updateOne(
            { _id: target._id },
            { $set: { role: "admin" } },
            { session }
          );

          if (
            replacementResult.modifiedCount !== 1 &&
            target.role !== "admin"
          ) {
            throw new Error(
              "Unable to promote the replacement account."
            );
          }

          const ownershipResult = await StoreOwnership.updateOne(
            {
              _id: currentOwnership._id,
              ownerId: admin._id,
            },
            {
              $set: { ownerId: target._id },
            },
            { session }
          );

          if (ownershipResult.modifiedCount !== 1) {
            throw new Error(
              "Ownership transfer could not be completed."
            );
          }

          const oldOwnerResult = await User.updateOne(
            {
              _id: admin._id,
              role: "admin",
            },
            {
              $set: { role: "user" },
            },
            { session }
          );

          if (oldOwnerResult.modifiedCount !== 1) {
            throw new Error(
              "Your administrator access could not be updated."
            );
          }
        });
      } finally {
        await session.endSession();
      }

      const result = NextResponse.json({
        success: true,
        message:
          "Ownership transferred successfully. Your account is now a regular user.",
        logoutRequired: true,
      });

      result.cookies.set("elan_session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return result;
    }

    return errorResponse("Unsupported action.");
  } catch (error) {
    console.error("Team management error:", error);

    return errorResponse(
      error.message || "Unable to complete the team management action.",
      500
    );
  }
}