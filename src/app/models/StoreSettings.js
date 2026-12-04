import mongoose from "mongoose";

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: "Élan", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    phone: { type: String, default: "", trim: true },
    whatsapp: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    instagram: { type: String, default: "", trim: true },
    pinterest: { type: String, default: "", trim: true },
    supportStart: { type: String, default: "09:00", trim: true },
    supportEnd: { type: String, default: "17:00", trim: true },
    supportTimezone: { type: String, default: "Asia/Karachi", trim: true },
    afterHoursNotice: { type: Boolean, default: true },
    notifications: { type: Boolean, default: true },
    notifyNewRegistrations: { type: Boolean, default: true },
    notifyNewOrders: { type: Boolean, default: true },
    notifyAccountDeletions: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const StoreSettings =
  mongoose.models.StoreSettings ||
  mongoose.model("StoreSettings", storeSettingsSchema);

export default StoreSettings;