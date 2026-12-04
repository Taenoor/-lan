"use client";

import { useEffect, useRef, useState } from "react";
import ProductGrid from "../Components/ProductGrid/ProductGrid";
import FilterBar from "../Components/FilterBar/FilterBar";

export default function MenPage() {
  const [menPerfumes, setMenPerfumes] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMenPerfumes() {
      try {
        const response = await fetch("/api/products?category=men", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load men's collection.");
        }

        const data = await response.json();
        setMenPerfumes(data.products || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(true);
          console.error("Men products error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMenPerfumes();

    return () => controller.abort();
  }, []);

  const sortedPerfumes = [...menPerfumes].sort((a, b) => {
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
      {
        threshold: 0.1,
      }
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
        className="px-6 pb-16 pt-24 md:px-12 md:pb-20 md:pt-32 lg:px-20"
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
            Men
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/55 md:text-base md:leading-8">
            A collection shaped by depth, character, and quiet confidence.
            Discover refined woods, spices, fresh accords, and darker
            compositions created to leave a lasting impression.
          </p>
        </div>
      </section>

      <div
        className={`transition-all duration-[900ms] delay-200 ease-out ${
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <FilterBar
          perfumes={menPerfumes}
          onSort={setSortBy}
        />
      </div>

      <section className="px-6 pb-24 pt-16 md:px-12 lg:px-20">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <p className="py-20 text-center text-sm text-black/50">
              Loading men's collection...
            </p>
          ) : error ? (
            <p className="py-20 text-center text-sm text-red-600">
              Unable to load the collection. Please try again.
            </p>
          ) : menPerfumes.length === 0 ? (
            <p className="py-20 text-center text-sm text-black/50">
              No fragrances found.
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