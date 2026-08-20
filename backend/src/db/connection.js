const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studio_gallery";
    await mongoose.connect(connStr);
    console.log(`MongoDB Connected successfully to ${mongoose.connection.host}`);
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    // Don't crash process, allow server to fallback to memory if offline
  }
};

module.exports = connectDB;
