import mongoose from "mongoose";
import User from "./models/user.js";
import crypto from "crypto";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });


const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const resetAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/skincare";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB:", mongoUri);

    const email = "admin@aalvora.com";
    const password = "admin123";
    const hashedPassword = hashPassword(password);

    const user = await User.findOneAndUpdate(
      { email },
      { 
        password: hashedPassword,
        role: "admin",
        firstName: "Admin",
        lastName: "User"
      },
      { upsert: true, new: true }
    );

    console.log("Admin account reset/created successfully.");
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("Hashed Password:", hashedPassword);
    
    process.exit(0);
  } catch (error) {
    console.error("Error resetting admin:", error.message);
    process.exit(1);
  }
};

resetAdmin();
