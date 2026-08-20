const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    clientName: { type: String, required: true },
    status: { type: String, enum: ["draft", "shared", "submitted", "completed"], default: "draft" },
    photoCount: { type: Number, default: 0 },
    selectionLimit: { type: Number, default: 5 },
    submittedByClient: { type: Boolean, default: false },
    isFinalDelivered: { type: Boolean, default: false },
    thumbnailColor: { type: String, default: "#7c3aed" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Gallery", gallerySchema);
