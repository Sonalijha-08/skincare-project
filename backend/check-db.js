import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/user.js";

dotenv.config();

const run = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/skincare";
    console.log("Connecting to:", mongoUri);
    await mongoose.connect(mongoUri);
    console.log("Connected!");
    const users = await User.find({});
    console.log("All users in DB:");
    users.forEach(u => {
      console.log(`- Email: ${u.email}, Role: ${u.role}, Name: ${u.firstName} ${u.lastName}, PassHash: ${u.password}`);
    });
    mongoose.connection.close();
  } catch (error) {
    console.error(error);
  }
};

run();
