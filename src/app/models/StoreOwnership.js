import mongoose from "mongoose";

const storeOwnershipSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "main",
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const StoreOwnership =
  mongoose.models.StoreOwnership ||
  mongoose.model("StoreOwnership", storeOwnershipSchema);

export default StoreOwnership;