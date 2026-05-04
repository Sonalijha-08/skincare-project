"use client";
import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-sky-200 text-white py-10 px-5 mt-12">
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between gap-8">

        <div>
          <h3 className="text-xl font-bold">SKIN Care</h3>
          <p className="mt-2 text-sm">Making pretty & joyful Life.</p>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Quick Links</h4>
          <ul className="list-none space-y-2 text-sm">
            <li><Link href="/" className="hover:text-blue-200">Home</Link></li>
            <li><Link href="/#products" className="hover:text-blue-200">Products</Link></li>
            <li><Link href="/cart" className="hover:text-blue-200">Cart</Link></li>
            <li><Link href="/login" className="hover:text-blue-200">Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Contact</h4>
          <p className="text-sm">Email: support@SKINcare.com</p>
          <p className="text-sm">Phone: +91 00000000010</p>
        </div>
      </div>

      <hr className="my-8 border-white/50" />

      <p className="text-center text-sm">
        © {new Date().getFullYear()} SKIN Care — All Rights Reserved 💙
      </p>
    </footer>
  );
}
