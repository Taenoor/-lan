"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const slides = [
  {
    desktopImage: "/Hero-Imgs/verdant.png",
    mobileImage: "/Hero-Imgs/verdant-mobile.png",
    heading: "SCENT, ELEVATED TO AN IDENTITY",
    subheading: "Bottled distinction for the uncompromised soul.",
  },
  {
    desktopImage: "/Hero-Imgs/azure.png",
    mobileImage: "/Hero-Imgs/azure-mobile.png",
    heading: "FRAGRANCE, TRANSLATED INTO A SOUL",
    subheading: "Rare essences designed to linger where words fall short.",
  },
  {
    desktopImage: "/Hero-Imgs/rouge.png",
    mobileImage: "/Hero-Imgs/rouge-mobile.png",
    heading: "PERFUME, ELEVATED TO A LEGACY",
    subheading: "Timeless notes crafted for the moments that define you.",
  },
  {
    desktopImage: "/Hero-Imgs/soleil.png",
    mobileImage: "/Hero-Imgs/soleil-mobile.png",
    heading: "ESSENCE, RECONCEIVED AS CHARACTER",
    subheading: "Absolute clarity of form for the modern minimalist.",
  },
  {
    desktopImage: "/Hero-Imgs/rosé.png",
    mobileImage: "/Hero-Imgs/rosé-mobile.png",
    heading: "FRAGRANCES, WOVEN INTO AN AURA",
    subheading: "Intimate layers that linger long after you leave the room.",
  },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const slide = slides[currentSlide];

  return (
    <main>
      <section className="relative h-[calc(100svh-76px)] min-h-[560px] w-full overflow-hidden bg-white md:h-[calc(100svh-88px)] md:min-h-[600px] lg:h-[calc(100vh-100px)] lg:min-h-[650px]">
        <div className="absolute inset-0">
          {slides.map((item, index) => (
            <picture key={item.desktopImage}>
              <source
                media="(max-width: 767px)"
                srcSet={item.mobileImage}
              />

              <img
                src={item.desktopImage}
                alt="Élan fragrance"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
              />
            </picture>
          ))}
        </div>

        <div className="absolute inset-0 z-10 flex items-center">
          <div className="w-full -translate-y-10 px-6 sm:-translate-y-12 sm:px-8 md:translate-y-0 md:px-10 lg:ml-16 lg:w-[42%] lg:max-w-[600px] lg:px-0 xl:ml-24">
            <div className="mb-6 flex items-center gap-3 sm:mb-7 sm:gap-4 md:mb-8 md:gap-5">
              <span className="text-[10px] tracking-[0.28em] text-black sm:text-[11px] sm:tracking-[0.3em] md:text-[12px] md:tracking-[0.35em]">
                {String(currentSlide + 1).padStart(2, "0")}
              </span>

              <div className="h-px w-12 bg-black/40 sm:w-20 md:w-24 lg:w-32" />

              <span className="text-[10px] tracking-[0.28em] text-black sm:text-[11px] sm:tracking-[0.3em] md:text-[12px] md:tracking-[0.35em]">
                {String(slides.length).padStart(2, "0")}
              </span>
            </div>

            <div
              key={currentSlide}
              className="animate-[fadeIn_1.1s_cubic-bezier(0.22,1,0.36,1)]"
            >
              <h1 className="max-w-[340px] font-serif text-[2rem] font-light leading-[1.08] tracking-[0.015em] text-black sm:max-w-[390px] sm:text-[2.35rem] md:max-w-[500px] md:text-5xl lg:max-w-[650px] lg:text-6xl xl:text-6xl">
                {slide.heading}
              </h1>

              <p className="mt-5 max-w-[290px] text-[13px] font-light leading-6 tracking-[0.06em] text-black/70 sm:mt-6 sm:max-w-[340px] sm:text-sm sm:leading-7 md:mt-7 md:max-w-[450px] md:text-lg md:leading-8">
                {slide.subheading}
              </p>

              <Link
                href="/shop"
                className="group mt-7 inline-flex min-h-[44px] items-center gap-3 border-b border-black pb-2 text-[10px] font-medium tracking-[0.18em] text-black transition-all duration-500 sm:mt-8 sm:gap-4 sm:text-[11px] sm:tracking-[0.2em] md:mt-9 md:text-[12px] md:tracking-[0.22em]"
              >
                SHOP THE SCENTS

                <span className="transition-transform duration-500 group-hover:translate-x-2">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}