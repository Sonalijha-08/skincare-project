import mongoose from "mongoose";
import User from "./models/user.js";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/aalvora");
    console.log("Connected to MongoDB");

    const adminEmail = "admin@aalvora.com";
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit(0);
    }

    const admin = await User.create({
      firstName: "Admin",
      lastName: "User",
      email: adminEmail,
      password: hashPassword("admin123"), // Default password
      role: "admin"
    });

    console.log("Admin user created successfully:", adminEmail);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin:", error.message);
    process.exit(1);
  }
};

seedAdmin();
