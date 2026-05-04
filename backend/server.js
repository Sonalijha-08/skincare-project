import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import cartRoutes from "./routes/cartRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import Product from "./models/product.js";
import { protect, adminAuth } from "./middleware/auth.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Public Routes
app.use("/api/cart", cartRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Public: get all DB products (for user-facing page)
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin Protected Routes (all behind protect + adminAuth)
app.use("/api/admin", protect, adminAuth, adminRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("Aalvora API is running...");
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
