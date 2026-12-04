"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function BottleBanner() {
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
      className="relative h-screen overflow-hidden bg-[#eee9e2]"
    >
      <picture
        className={`absolute inset-0 h-full w-full transition-transform duration-[1400ms] ease-out ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <source
          media="(max-width: 639px)"
          srcSet="/advertisment/Collection-Ad-Mobile.webp"
        />

        <source
          media="(max-width: 1023px)"
          srcSet="/advertisment/Collection-Ad-Tablet.webp"
        />

        <source
          media="(max-width: 1440px)"
          srcSet="/advertisment/Collection-Ad-Laptop.webp"
        />

        <img
          src="/advertisment/Collection-Ad.webp"
          alt="Élan Fragrances"
          className="h-full w-full object-cover"
        />
      </picture>

      <div className="absolute inset-0 bg-black/5" />

      <div className="relative z-10 flex h-full items-center px-6 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-24">
        <div
          className={`max-w-[340px] -translate-y-2 transition-transform duration-[1400ms] ease-out sm:max-w-[400px] md:max-w-[430px] lg:max-w-[460px] xl:max-w-md ${
            visible ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-black/55 sm:text-xs md:text-sm">
            Élan
          </p>

          <h2 className="mt-3 font-serif text-4xl font-light leading-tight tracking-[0.06em] text-black sm:text-5xl md:text-5xl lg:mt-4 lg:text-6xl">
            Find Your Essence
          </h2>

          <p className="mt-5 max-w-md text-sm font-light leading-7 tracking-wide text-black/80 sm:mt-6 sm:text-base sm:leading-8 md:text-lg md:leading-9 lg:text-black/65">
            Explore a collection of distinctive fragrances, each created to
            become a reflection of character, mood, and individuality.
          </p>

          <Link
            href="/shop"
            className="group mt-7 inline-flex items-center gap-4 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-black transition-all duration-500 hover:border-black sm:mt-8 sm:gap-5 sm:text-xs sm:tracking-[0.3em]"
          >
            Explore the Collection
            <span className="text-base transition-transform duration-500 group-hover:translate-x-2">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}