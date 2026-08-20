const mongoose = require("mongoose");

const studioSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    storageQuota: { type: Number, default: 100 * 1024 * 1024 * 1024 }, // 100GB
    storageUsed: { type: Number, default: 0 },
    status: { type: String, default: "ACTIVE" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Studio", studioSchema);
