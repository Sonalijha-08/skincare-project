import express from "express";
import Order from "../models/order.js";

const router = express.Router();

// Create order
router.post("/", async (req, res) => {
  try {
    const { items, address, paymentMethod, total } = req.body;
    
    const orderId = `AAL${Date.now().toString().slice(-8)}`;
    
    const newOrder = await Order.create({
      orderId,
      items,
      address,
      paymentMethod,
      total
    });

    res.status(201).json({ orderId: newOrder.orderId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ placedAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get order by ID
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id });
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

