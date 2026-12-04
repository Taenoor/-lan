"use client";

import { useEffect, useRef, useState } from "react";
import ProductGrid from "../ProductGrid/ProductGrid";

const featuredIds = [
  "cacao",
  "amande",
  "musc",
  "citrea",
  "lilas",
  "verdant",
  "azure",
  "lune",
];

export default function Featured() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [perfumes, setPerfumes] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFeatured() {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to fetch featured perfumes.");
        }

        const data = await response.json();
        const productsById = new Map(
          data.products.map((product) => [product.id, product])
        );

        setPerfumes(
          featuredIds
            .map((id) => productsById.get(id))
            .filter(Boolean)
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Featured products error:", error);
        }
      }
    }

    fetchFeatured();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="-mt-16 bg-[#f4f3ef] px-4 py-16 sm:-mt-16 sm:px-6 sm:py-18 md:-mt-20 md:px-10 md:py-20 lg:-mt-24 lg:px-16 lg:py-24 xl:px-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div
          className={`text-center transition-all duration-[1000ms] ease-out ${
            visible
              ? "translate-y-0 opacity-100"
              : "translate-y-12 opacity-0"
          }`}
        >
          <h2 className="mx-auto max-w-[340px] font-serif text-[30px] font-light leading-[1.15] tracking-wide text-black sm:max-w-[500px] sm:text-[36px] md:max-w-[650px] md:text-5xl lg:max-w-none lg:text-6xl">
            Discover the Fragrances of Élan
          </h2>

          <p className="mx-auto mt-4 max-w-[340px] text-[13px] font-light leading-6 tracking-wide text-black/55 sm:mt-5 sm:max-w-[500px] sm:text-sm sm:leading-7 md:max-w-[650px] md:text-base lg:max-w-3xl">
            A curated selection of compositions, each created with its own
            character, depth, and distinctive presence.
          </p>
        </div>

        <div
          className={`mt-12 transition-all duration-[1200ms] delay-200 ease-out sm:mt-14 md:mt-16 lg:mt-16 ${
            visible
              ? "translate-y-0 opacity-100"
              : "translate-y-16 opacity-0"
          }`}
        >
          <ProductGrid perfumes={perfumes} />
        </div>
      </div>

      <div
        className={`mx-auto mt-24 w-full max-w-7xl transition-all duration-[1000ms] delay-300 ease-out sm:mt-28 md:mt-32 lg:mt-36 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <div className="border-t border-black/15" />
      </div>
    </section>
  );
}