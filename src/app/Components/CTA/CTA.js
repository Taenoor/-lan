"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function CTA() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.2,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#171513] px-6 py-24 md:px-12 md:py-32 lg:px-20 lg:py-36"
    >
      <div
        className={`mx-auto flex max-w-5xl flex-col items-center text-center transition-all duration-[1400ms] ease-out ${
          visible
            ? "translate-y-0 opacity-100"
            : "translate-y-12 opacity-0"
        }`}
      >
        <p className="text-xs font-medium uppercase tracking-[0.5em] text-white/50 md:text-sm">
          Élan
        </p>

        <h2 className="mt-5 font-serif text-5xl font-light tracking-[0.08em] text-white md:text-6xl lg:text-7xl">
          Find Your Signature
        </h2>

        <p className="mt-6 max-w-xl text-sm font-light leading-8 tracking-wide text-white/55 md:text-base md:leading-9">
          Discover fragrances created to become part of your identity,
          your moments, and the memories you leave behind.
        </p>

        <Link
          href="/shop"
          className="group mt-10 inline-flex items-center gap-5 border-b border-white/30 pb-3 text-xs font-medium uppercase tracking-[0.35em] text-white transition-all duration-500 hover:border-white"
        >
          Explore Élan
          <span className="text-base transition-transform duration-500 group-hover:translate-x-2">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}