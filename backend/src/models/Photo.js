const mongoose = require("mongoose");

const photoSchema = new mongoose.Schema(
  {
    galleryId: { type: String, required: true },
    name: { type: String, required: true },
    color: { type: String, default: "#7c3aed" },
    selected: { type: Boolean, default: false },
    remark: { type: String, default: "" },
    isEdited: { type: Boolean, default: false },
    type: { type: String, enum: ["raw", "edited"], default: "raw" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Photo", photoSchema);
