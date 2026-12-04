"use client";

import { useEffect, useRef, useState } from "react";
import ProductGrid from "../Components/ProductGrid/ProductGrid";
import FilterBar from "../Components/FilterBar/FilterBar";

export default function ShopPage() {
  const [sortBy, setSortBy] = useState("default");
  const [visible, setVisible] = useState(false);
  const [perfumes, setPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const sectionRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPerfumes() {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load perfumes.");
        }

        const data = await response.json();
        setPerfumes(data.products || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Unable to load the collection. Please try again.");
          console.error("Shop products error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPerfumes();

    return () => controller.abort();
  }, []);

  const sortedPerfumes = [...perfumes].sort((a, b) => {
    if (sortBy === "low") {
      return a.price - b.price;
    }

    if (sortBy === "high") {
      return b.price - a.price;
    }

    if (sortBy === "popular") {
      return b.popularity - a.popularity;
    }

    return 0;
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <main className="bg-white">
      <section
        ref={sectionRef}
        className="px-6 pb-14 pt-20 md:px-12 md:pb-16 md:pt-28 lg:px-20"
      >
        <div
          className={`mx-auto max-w-7xl text-center transition-all duration-[1000ms] ease-out ${
            visible
              ? "translate-y-0 opacity-100"
              : "translate-y-12 opacity-0"
          }`}
        >
          <p className="text-sm font-medium text-black/45">
            The Élan Collection
          </p>

          <h1 className="mt-5 font-serif text-5xl font-light tracking-wide text-black md:text-7xl">
            Shop
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/55 md:text-base md:leading-8">
            Discover the complete Élan collection, where each fragrance is
            composed to express a different mood, memory, and identity.
          </p>
        </div>
      </section>

      <div
        className={`transition-all duration-[900ms] delay-200 ease-out ${
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <FilterBar perfumes={perfumes} onSort={setSortBy} />
      </div>

      <section className="px-6 pb-24 pt-16 md:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <p className="py-20 text-center text-sm text-black/50">
              Loading the Élan collection...
            </p>
          ) : error ? (
            <p className="py-20 text-center text-sm text-red-600">
              {error}
            </p>
          ) : perfumes.length === 0 ? (
            <p className="py-20 text-center text-sm text-black/50">
              No perfumes found.
            </p>
          ) : (
            <div
              className={`transition-all duration-[1200ms] delay-300 ease-out ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-16 opacity-0"
              }`}
            >
              <ProductGrid perfumes={sortedPerfumes} />
            </div>
          )}

          <div
            className={`mt-20 transition-all duration-[1000ms] delay-400 ease-out ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }`}
          >
            <div className="border-t border-black/10" />
          </div>
        </div>
      </section>
    </main>
  );
}