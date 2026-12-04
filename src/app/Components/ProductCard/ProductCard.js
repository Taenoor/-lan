"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../Cart/CartContext";

export default function ProductCard({ perfume }) {
  const images = perfume.images || [perfume.image];
  const [currentImage, setCurrentImage] = useState(0);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  function handleAddToCart() {
    addToCart(perfume);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  return (
    <article className="group w-full overflow-hidden rounded-[16px] border border-black/15 bg-white shadow-none transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_18px_35px_rgba(0,0,0,0.10)]">
      <div
        className="relative h-[270px] w-full overflow-hidden"
        style={{ backgroundColor: "#f4f1ed" }}
      >
        <Link
          href={`/${perfume.category}/${perfume.id}`}
          className="absolute left-4 top-4 z-10 rounded-full border border-black bg-white px-5 py-1.5 text-[11px] font-medium tracking-[0.1em] text-black transition-transform duration-300 hover:scale-105"
        >
          VIEW DETAILS
        </Link>

        <div className="relative h-full w-full">
          {images.map((image, index) => (
            <Image
              key={image}
              src={image}
              alt={`${perfume.name} perfume`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              priority={false}
              loading="lazy"
              className={`object-cover transition-opacity duration-700 ${
                index === currentImage ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentImage(index)}
                aria-label={`View image ${index + 1}`}
                aria-pressed={index === currentImage}
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  index === currentImage
                    ? "scale-125 bg-black"
                    : "bg-black/30"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-6 pb-6 pt-5">
        <h3 className="text-[24px] font-normal tracking-wide text-black">
          {perfume.name}
        </h3>

        <p className="mt-3 text-[15px] leading-[1.7] text-black/65">
          {perfume.description}
        </p>

        <div className="mt-6 flex items-center justify-between gap-4">
          <span className="text-[18px] font-medium tracking-wide text-black">
            Rs. {Number(perfume.price).toLocaleString("en-PK")}
          </span>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`Add ${perfume.name} to cart`}
            className={`rounded-full border px-6 py-3 text-[12px] font-medium tracking-[0.1em] transition-all duration-300 hover:scale-105 ${
              added
                ? "border-black bg-black text-white"
                : "border-black bg-white text-black"
            }`}
          >
            {added ? "ADDED TO BAG ✓" : "ADD TO CART"}
          </button>
        </div>
      </div>
    </article>
  );
}
