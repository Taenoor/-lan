"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const collections = [
  {
    name: "Women",
    description: "Luminous florals & intimate accords.",
    image: "/collections/Women.webp",
    mobileImage: "/collections/Women-Mobile.webp",
    tabletImage: "/collections/Women-Tablet.webp",
    laptopImage: "/collections/Women-Laptop.webp",
    href: "/women",
  },
  {
    name: "Men",
    description: "Woods, spices & refined depth.",
    image: "/collections/Men.webp",
    mobileImage: "/collections/Men-Mobile.webp",
    tabletImage: "/collections/Men-Tablet.webp",
    laptopImage: "/collections/Men-Laptop.webp",
    href: "/men",
  },
  {
    name: "Unisex",
    description: "Distinctive fragrances without boundaries.",
    image: "/collections/Unisex.webp",
    mobileImage: "/collections/Unisex-Mobile.webp",
    tabletImage: "/collections/Unisex-Tablet.webp",
    laptopImage: "/collections/Unisex-Laptop.webp",
    href: "/unisex",
  },
  {
    name: "Signature",
    description: "The distinctive essence of Élan.",
    image: "/collections/Signature.webp",
    mobileImage: "/collections/Signature-Mobile.webp",
    tabletImage: "/collections/Signature-Tablet.webp",
    laptopImage: "/collections/Signature-Laptop.webp",
    href: "/signature",
  },
];

export default function Collections() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.15,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const activeCollection = collections[active];

  return (
    <section
      ref={sectionRef}
      className="bg-[#F4F3EF] px-4 pb-16 pt-16 min-[375px]:px-5 min-[375px]:pb-20 min-[375px]:pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-24 lg:pt-28 xl:px-20"
    >
      <div className="mx-auto w-full max-w-7xl">

        {/* MOBILE + TABLET */}

        <div className="lg:hidden">
          <div
            className={`transition-all duration-[1200ms] ease-out ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-10 opacity-0"
            }`}
          >
            <p className="text-[10px] uppercase tracking-[0.35em] text-black/55 min-[375px]:text-[11px] sm:text-xs sm:tracking-[0.4em] md:text-sm">
              Explore the collections
            </p>

            <h2 className="mt-3 max-w-2xl font-serif text-[1.8rem] font-light leading-[1.15] tracking-wide text-black min-[375px]:text-[1.95rem] sm:mt-4 sm:text-3xl md:text-4xl">
              Find a fragrance that feels distinctly yours.
            </h2>
          </div>

          <div
            className={`mt-8 transition-all duration-[1200ms] delay-150 ease-out min-[375px]:mt-9 sm:mt-10 md:mt-11 ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }`}
          >
            {collections.map((collection, index) => (
              <button
                key={collection.name}
                type="button"
                onClick={() => setActive(index)}
                className="block w-full border-t border-black/15 py-4 text-left min-[375px]:py-5 sm:py-5 md:py-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5 min-[375px]:gap-3 sm:gap-3.5">
                      <span className="shrink-0 text-[7px] tracking-[0.2em] text-black/35 sm:text-[8px]">
                        0{index + 1}
                      </span>

                      <h3
                        className={`font-serif text-[1.45rem] font-light tracking-wide transition-all duration-500 min-[375px]:text-[1.55rem] sm:text-2xl md:text-3xl ${
                          active === index
                            ? "translate-x-1.5 text-black"
                            : "text-black/45"
                        }`}
                      >
                        {collection.name}
                      </h3>
                    </div>

                    <p className="ml-[19px] mt-1.5 max-w-[300px] text-[9px] leading-5 tracking-wide text-black/50 min-[375px]:ml-[21px] min-[375px]:text-[10px] sm:ml-6 sm:text-xs sm:leading-5">
                      {collection.description}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-sm transition-all duration-500 min-[375px]:text-base ${
                      active === index
                        ? "translate-x-1 text-black"
                        : "text-black/30"
                    }`}
                  >
                    →
                  </span>
                </div>
              </button>
            ))}

            <div className="border-t border-black/15" />
          </div>

          <div
            className={`mt-7 transition-all duration-[1200ms] delay-300 ease-out min-[375px]:mt-8 sm:mt-9 md:mt-10 ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-10 opacity-0"
            }`}
          >
            <div className="mb-6 min-[375px]:mb-7 sm:mb-8 md:mb-9">
              <Link
                href={activeCollection.href}
                className="group inline-flex items-center gap-4 border-b border-black/30 pb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-black transition-all duration-500 hover:border-black sm:text-[11px] sm:tracking-[0.22em] md:text-xs md:tracking-[0.25em]"
              >
                Explore {activeCollection.name}

                <span className="text-sm transition-transform duration-500 group-hover:translate-x-2 sm:text-base">
                  →
                </span>
              </Link>
            </div>

            <div className="relative h-[390px] w-full overflow-hidden bg-[#e8e5df] min-[375px]:h-[430px] sm:h-[500px] md:h-[560px]">
              {collections.map((collection, index) => (
                <div
                  key={collection.name}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    active === index ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <picture>
                    <source
                      media="(max-width: 639px)"
                      srcSet={collection.mobileImage}
                    />

                    <source
                      media="(min-width: 640px) and (max-width: 767px)"
                      srcSet={collection.tabletImage}
                    />

                    <img
                      src={collection.image}
                      alt={`${collection.name} Collection`}
                      className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ${
                        active === index ? "scale-100" : "scale-105"
                      }`}
                    />
                  </picture>
                </div>
              ))}

              <div className="absolute bottom-4 left-4 min-[375px]:bottom-5 min-[375px]:left-5 sm:bottom-6 sm:left-6">
                <span className="bg-white/85 px-3 py-1.5 text-[8px] uppercase tracking-[0.3em] text-black backdrop-blur-sm sm:px-3.5 sm:py-2 sm:text-[9px]">
                  {activeCollection.name}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LAPTOP + DESKTOP */}

        <div className="hidden lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-14 xl:gap-16">
          <div
            className={`relative min-h-[560px] overflow-hidden bg-[#e8e5df] transition-all duration-[1200ms] ease-out xl:min-h-[600px] ${
              visible
                ? "translate-x-0 opacity-100"
                : "translate-x-[-50px] opacity-0"
            }`}
          >
            {collections.map((collection, index) => (
              <div
                key={collection.name}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  active === index ? "opacity-100" : "opacity-0"
                }`}
              >
                <picture>
                  <source
                    media="(min-width: 1024px) and (max-width: 1440px)"
                    srcSet={collection.laptopImage}
                  />

                  <img
                    src={collection.image}
                    alt={`${collection.name} Collection`}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ${
                      active === index
                        ? "translate-x-0 scale-100"
                        : "translate-x-0 scale-105"
                    }`}
                  />
                </picture>

                {/* Small-laptop composition adjustment */}
                <div className="pointer-events-none absolute inset-0 hidden min-[1024px]:max-[1440px]:block">
                  <div
                    className={`absolute inset-0 transition-transform duration-[1400ms] ${
                      active === index
                        ? "translate-x-0"
                        : "translate-x-0"
                    }`}
                  />
                </div>
              </div>
            ))}

            <div className="absolute bottom-5 left-5">
              <span className="bg-white/85 px-3 py-1.5 text-[8px] uppercase tracking-[0.3em] text-black backdrop-blur-sm">
                {activeCollection.name}
              </span>
            </div>
          </div>

          <div
            className={`flex flex-col justify-center transition-all duration-[1200ms] ease-out lg:py-6 ${
              visible
                ? "translate-x-0 opacity-100"
                : "translate-x-[50px] opacity-0"
            }`}
          >
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-black/55 md:text-sm">
                Explore the collections
              </p>

              <h2 className="mt-4 max-w-md font-serif text-3xl font-light leading-tight tracking-wide text-black lg:text-4xl xl:text-[2.65rem]">
                Find a fragrance that feels distinctly yours.
              </h2>
            </div>

            <div className="mt-9">
              {collections.map((collection, index) => (
                <Link
                  key={collection.name}
                  href={collection.href}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className="group block border-t border-black/15 py-5 last:border-b"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="text-[8px] tracking-[0.2em] text-black/35">
                          0{index + 1}
                        </span>

                        <h3
                          className={`font-serif text-2xl font-light tracking-wide transition-all duration-500 md:text-3xl ${
                            active === index
                              ? "translate-x-1.5 text-black"
                              : "text-black/45"
                          }`}
                        >
                          {collection.name}
                        </h3>
                      </div>

                      <p className="ml-6 mt-1.5 text-[10px] tracking-wide text-black/50 md:text-xs">
                        {collection.description}
                      </p>
                    </div>

                    <span
                      className={`text-base transition-all duration-500 ${
                        active === index
                          ? "translate-x-1 text-black"
                          : "text-black/30"
                      }`}
                    >
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className={`mx-auto mt-20 w-full max-w-7xl transition-all duration-[1000ms] ease-out min-[375px]:mt-24 sm:mt-28 md:mt-32 lg:mt-36 ${
          visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
        }`}
      >
        <div className="border-t border-black/15" />
      </div>
    </section>
  );
}