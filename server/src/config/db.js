import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === "your_mongodb_atlas_connection_string_here") {
    throw new Error("MONGODB_URI is missing or still has the placeholder in server/.env");
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
}