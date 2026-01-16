
"use client";

import Link from "next/link";
import { useState } from "react";
import Footer from "../components/footer";

interface Product {
  productId: string;
  name: string;
  img: string;
  price: number;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const addToCart = async (product: Product) => {
  try {
    await fetch("http://localhost:5000/api/cart", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(product),
    });

    alert("Added to cart 🛒");
  } catch (error) {
    console.error("Add to cart failed", error);
  }
};

  return (
    <div className="flex flex-col min-h-screen">
      <main className="bg-[#eef5ef] px-6 py-10 pt-20 flex-grow">
     <nav className="fixed top-0 left-0 right-0 z-10 w-full bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        
        {/* LEFT - HAMBURGER */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-2xl"
          >
            ☰
          </button>

          {/* DROPDOWN MENU */}
          {menuOpen && (
            <div className="absolute top-10 left-0 bg-white shadow-md rounded-xl w-40 p-3 z-50">
              <p className="py-2 hover:text-pink-500 cursor-pointer">About Us</p>
              <p className="py-2 hover:text-pink-500 cursor-pointer">Settings</p>
              <p className="py-2 hover:text-pink-500 cursor-pointer">More</p>
            </div>
          )}
        </div>

        {/* CENTER - LOGO */}
        <h1 className="text-2xl font-bold text-blue-600">
          AALVORA
        </h1>

        {/* RIGHT - ICONS */}
        <div className="flex items-center gap-5">
          
          {/* SEARCH */}
          <button className="text-xl">🔍</button>

          {/* CART */}
           <Link href="/cart">
          <button className="text-xl relative">
            🛒
           <span className="absolute -top-2 -right-2 bg-pink-500 text-white text-xs px-1 rounded-full">
  0
</span>

          </button>
          </Link>

          {/* LOGIN */}
          <Link href="/login">
            <button className="bg-pink-500 text-white px-4 py-1 rounded-full text-sm hover:opacity-90">
              Login
            </button>
          </Link>
        </div>

      </nav>

      
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto bg-[#fffaf5] rounded-3xl p-10 grid md:grid-cols-2 gap-10 items-center">
        
        {/* LEFT CONTENT */}
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-gray-800 leading-tight">
            Skin Care <br /> Products
          </h1>

          <p className="mt-4 text-gray-600">
            Natural skincare made with love. Nourish your skin with
            safe and effective ingredients.
          </p>

          <Link href="/cart">
            <button className="mt-6 bg-[#c89b6d] text-white px-6 py-3 rounded-full hover:opacity-90">
              Shop Now
            </button>
          </Link>

          {/* FEATURES */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm text-gray-600">
            <div>🚚 Free Delivery</div>
            <div>🌿 Natural</div>
            <div>🎁 Gift Package</div>
            <div>🔄 Easy Return</div>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="flex justify-center">
          <img
            src="/image/img.jpg"
            alt="Skincare product"
            className="max-h-[420px]"
          />
        </div>
      </section>

      {/* WHO ARE WE */}
      <section className="max-w-7xl mx-auto mt-20 grid md:grid-cols-2 gap-12 items-center">
        
        <div className="flex justify-center">
          <img
            src="/image/slide1.jpg"
            alt="Model"
            className="w-64 h-64 object-cover rounded-full"
          />
        </div>

        <div>
          <h2 className="text-3xl font-serif text-gray-800">
            Who Are We?
          </h2>
          <p className="mt-4 text-gray-600">
            We create skincare products inspired by nature and ancient
            beauty rituals. Our goal is healthy, glowing skin for everyone.
          </p>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="max-w-7xl mx-auto mt-20">
        <h2 className="text-3xl font-serif text-center text-gray-800">
          Trending Products
        </h2>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">

          {[
            { productId: "1", name: "Aloe Vera", img: "aloe-vera.jpeg", price: 20 },
            { productId: "2", name: "Vitamin C", img: "vitamin-c.jpeg", price: 25 },
            { productId: "3", name: "Sunscreen", img: "sunscreen.jpeg", price: 30 },
            { productId: "4", name: "Rose Toner", img: "slide2.jpg", price: 15 } // Assuming slide2.jpg for the fourth
          ].map(
            (item, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-5 text-center shadow-sm hover:shadow-md transition"
              >
                <img
                  src={`/image/${item.img}`}
                  className="mx-auto h-32"
                  alt={item.name}
                />
                <h3 className="mt-4 font-medium">{item.name}</h3>
                <button
                  className="mt-3 text-sm bg-pink-500 text-white px-4 py-1 rounded-full"
                  onClick={() => addToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            )
          )}
        </div>
      </section>

      </main>
      <Footer />
    </div>
  );
}
