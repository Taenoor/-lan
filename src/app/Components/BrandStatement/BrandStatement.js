"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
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
        threshold: 0.15,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-[1000ms] ease-out ${
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-12 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function BrandStatement() {
  return (
    <section className="bg-[#ece8e1] px-4 pt-10 pb-8 sm:px-6 sm:pt-12 sm:pb-10 md:px-10 md:pt-14 md:pb-12 lg:px-14 lg:pt-16 lg:pb-12 xl:px-20">
      <div className="mx-auto flex w-full max-w-7xl flex-col">
        <Reveal>
          <h2 className="text-center font-serif text-3xl font-light tracking-wide text-black sm:text-4xl md:text-4xl lg:text-5xl">
            About Élan
          </h2>
        </Reveal>

        <div className="mt-8 sm:mt-10 md:mt-12 lg:mt-12">
          <div className="grid w-full grid-cols-1 gap-10 sm:gap-12 md:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-stretch lg:gap-12 xl:grid-cols-[500px_24px_560px] xl:items-center xl:gap-[24px] xl:translate-x-4">
            <Reveal
              delay={150}
              className="mx-auto aspect-square w-full max-w-[500px] overflow-hidden bg-[#ddd6cc] lg:mx-0 lg:aspect-auto lg:h-full lg:max-w-none"
            >
              <img
                src="/BrandStatement/BrandStatement.png"
                alt="Jardin"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </Reveal>

            <div className="hidden xl:block" />

            <div className="mx-auto flex w-full max-w-[620px] flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
              <Reveal delay={250} className="w-full text-center lg:text-left">
                <h3 className="font-serif text-2xl font-light tracking-wide text-black sm:text-3xl">
                  Our Philosophy:
                </h3>
              </Reveal>

              <Reveal delay={400} className="w-full text-center lg:text-left">
                <p className="mt-4 text-sm font-light leading-7 tracking-wide text-black/65 sm:text-base sm:leading-8">
                  Élan was created around a simple idea: fragrance should feel
                  personal. Not simply something you wear, but something that
                  becomes part of how you are remembered.
                </p>
              </Reveal>

              <Reveal delay={550} className="w-full text-center lg:text-left">
                <p className="mt-4 text-sm font-light leading-7 tracking-wide text-black/60 sm:text-base sm:leading-8">
                  We believe a fragrance should have its own identity, just as
                  the person wearing it does. Every composition begins with a
                  carefully considered balance of notes, textures, contrasts,
                  and atmosphere, creating scents that feel expressive without
                  ever becoming overwhelming.
                </p>
              </Reveal>

              <Reveal delay={700} className="w-full text-center lg:text-left">
                <p className="mt-4 text-sm font-light leading-7 tracking-wide text-black/55 sm:text-base sm:leading-8">
                  From luminous florals and fresh citrus to warm woods, soft
                  musks, and deeper accords, each Élan fragrance is designed to
                  evoke something beyond scent. A feeling, a memory, a presence.
                  Something that quietly stays with you.
                </p>
              </Reveal>

              <Reveal
                delay={850}
                className="flex w-full justify-center lg:justify-start"
              >
                <Link
                  href="/about"
                  className="group mt-6 inline-flex items-center gap-4 border-b border-black/25 pb-2.5 text-[10px] font-medium uppercase tracking-[0.3em] text-black transition-all duration-500 hover:border-black"
                >
                  Read More
                  <span className="transition-transform duration-500 group-hover:translate-x-2">
                    →
                  </span>
                </Link>
              </Reveal>
            </div>
          </div>
        </div>

        <Reveal delay={300}>
          <div className="mt-14 border-t border-black/15 sm:mt-16 md:mt-18 lg:mt-20" />
        </Reveal>
      </div>
    </section>
  );
}