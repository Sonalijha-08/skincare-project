"use client";
import React, { useEffect, useState } from "react";

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/cart");
      const data = await res.json();
      setCartItems(data);
    } catch (error) {
      console.error("Failed to fetch cart", error);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-100 to-blue-90 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-2xl w-full">
        <h1 className="text-2xl font-bold text-center text-sky-600 mb-6">
          Your Cart
        </h1>

        <div className="space-y-4">
          {cartItems.length === 0 ? (
            <p className="text-center text-gray-500">
              Your cart is empty.
            </p>
          ) : (
            cartItems.map((item: any) => (
              <div
                key={item._id}
                className="flex justify-between items-center border p-4 rounded"
              >
                <div>
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-gray-600">₹{item.price}</p>
                </div>
                <p>Qty: {item.quantity}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}