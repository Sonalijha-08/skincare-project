import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.js";
import crypto from "crypto";

dotenv.config();

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const createAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/aalvora";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    const email = "admin@aalvora.com";
    const password = "adminpassword123";
    const hashedPassword = hashPassword(password);

    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      existingAdmin.role = "admin";
      existingAdmin.password = hashedPassword;
      await existingAdmin.save();
      console.log("Admin user updated");
    } else {
      await User.create({
        firstName: "Admin",
        lastName: "User",
        email,
        password: hashedPassword,
        role: "admin"
      });
      console.log("Admin user created");
    }

    mongoose.connection.close();
  } catch (error) {
    console.error("Error creating admin:", error);
    process.exit(1);
  }
};

createAdmin();
