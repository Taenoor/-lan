import mongoose from "mongoose";

const adminLockSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "admin-role-management",
    },
    revision: {
      type: Number,
      default: 0,
    },
  },
  {
    versionKey: false,
  }
);

const AdminLock =
  mongoose.models.AdminLock ||
  mongoose.model("AdminLock", adminLockSchema);

export default AdminLock;