const mongoose = require("mongoose");
const env = require("./env");

async function connectDB() {
  try {
    mongoose.set("strictQuery", true);
    const conn = await mongoose.connect(env.mongoUri, {
      autoIndex: env.nodeEnv !== "production",
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;