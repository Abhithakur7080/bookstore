import mongoose from "mongoose";
import { serverConfig } from "../config";

/**
 * Establish a connection to the MongoDB database.
 * Uses mongoose's `dbName` option so local, Docker, and Atlas URIs
 * (including query strings and trailing slashes) all work cleanly.
 */
const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(serverConfig.mongoUri, {
      dbName: serverConfig.mongoDbName,
      maxPoolSize: 20,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
      heartbeatFrequencyMS: 10000,
      retryWrites: true,
      w: "majority",
    });

    console.info(`✅ MongoDB connected successfully (db: ${serverConfig.mongoDbName}).`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("❌ MongoDB connection failed:", message);
    process.exit(1);
  }
};

mongoose.connection.on("connected", () => {
  console.info("🔌 MongoDB connection established.");
});

mongoose.connection.on("reconnected", () => {
  console.info("🔁 MongoDB reconnected.");
});

mongoose.connection.on("disconnected", () => {
  console.warn("⚠️ MongoDB disconnected.");
});

mongoose.connection.on("error", (err: Error) => {
  console.error("🚨 MongoDB connection error:", err.message);
});

export default connectDB;
