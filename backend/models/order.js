import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  items: [{
    name: String,
    price: Number,
    quantity: Number,
    img: String
  }],
  address: {
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pin: String
  },
  paymentMethod: String,
  total: Number,
  status: { type: String, default: "placed" },
  placedAt: { type: Date, default: Date.now }
});

const Order = mongoose.model("Order", orderSchema);

export default Order;

