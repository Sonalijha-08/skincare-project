"use client";
import { useState, useEffect } from "react";

const images = [
  "/image/slide1.jpg",
  "/image/slide2.jpg",
  "/image/slide3.jpg",
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-[350px] md:h-[500px] rounded-xl overflow-hidden relative">
      {images.map((img, index) => (
        <img
          key={index}
          src={img}
          alt="slider"
          className={`absolute w-full h-full object-cover transition-opacity duration-700 ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
