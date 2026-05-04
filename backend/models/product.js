import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  sub: { type: String, default: "" },
  tag: { type: String, default: "" },
  rating: { type: Number, default: 4.5 },
  reviews: { type: Number, default: 0 },
  color: { type: String, default: "#c97b7b" },
  description: { type: String, default: "" },
  ingredients: { type: [String], default: [] },
  skinTypes: { type: [Object], default: [] },
  howToUse: { type: String, default: "" },
  size: { type: String, default: "30ml" },
  benefits: { type: [String], default: [] },
  variants: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

const Product = mongoose.model("Product", productSchema);

export default Product;
