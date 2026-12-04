"use client";

import Link from "next/link";
import Image from "next/image";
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

export default function AboutPage() {
  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-32 md:pt-32 lg:px-14 lg:pt-36 xl:px-20">
        <div className="mx-auto max-w-7xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-black/45 sm:text-xs sm:tracking-[0.45em] md:text-sm">
              The House of Élan
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              About Élan
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:text-base sm:leading-8 md:mt-8 md:text-lg md:leading-9">
              Fragrance, translated into identity. Élan is a collection of
              distinctive compositions created around character, atmosphere,
              memory, and the quiet individuality of the person wearing them.
            </p>
          </Reveal>
        </div>

        <Reveal
          delay={450}
          className="mx-auto mt-16 max-w-7xl overflow-hidden bg-[#eeeae4] sm:mt-20 md:mt-24"
        >
          <div className="relative aspect-[16/9] w-full sm:aspect-[16/8]">
            <Image
              src="/About/About-Banner.webp"
              alt="Élan Fragrances"
              fill
              priority
              sizes="100vw"
              className="object-cover transition-transform duration-[1600ms] hover:scale-[1.02]"
            />
          </div>
        </Reveal>
      </section>

      <section className="bg-[#eeeae4] px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-32 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-black/45 sm:text-xs sm:tracking-[0.4em]">
              Our Beginning
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:mt-6 lg:text-6xl">
              A fragrance should feel like part of you.
            </h2>
          </Reveal>

          <div className="mx-auto mt-8 max-w-3xl sm:mt-10">
            <Reveal delay={300}>
              <p className="text-[13px] font-light leading-7 tracking-wide text-black/65 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                Élan began with a simple idea: fragrance should be more than
                something applied at the end of a routine. It should feel
                connected to the person wearing it, becoming part of their
                presence, their moments, and the memories associated with them.
              </p>
            </Reveal>

            <Reveal delay={450}>
              <p className="mt-5 text-[13px] font-light leading-7 tracking-wide text-black/60 sm:mt-6 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                We imagined a fragrance house where no single idea of elegance
                defines the collection. Instead, Élan explores the many ways
                scent can express personality. Some compositions are luminous
                and delicate, while others are warm, fresh, deep, mysterious,
                or atmospheric.
              </p>
            </Reveal>

            <Reveal delay={600}>
              <p className="mt-5 text-[13px] font-light leading-7 tracking-wide text-black/60 sm:mt-6 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                Each fragrance begins with its own identity. Notes are selected
                not simply for how they smell individually, but for the feeling
                they create together. Texture, contrast, warmth, freshness,
                depth, and softness all have a place in the Élan collection.
              </p>
            </Reveal>

            <Reveal delay={750}>
              <p className="mt-5 text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-6 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                Most importantly, every composition leaves room for the person
                wearing it. A fragrance can mean something different to
                everyone. It can become associated with a particular season,
                place, memory, or moment until it feels inseparable from your
                own story.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-32 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-start gap-12 sm:gap-14 md:gap-16 lg:grid-cols-[1fr_1fr] lg:gap-20 xl:gap-24">
            <Reveal className="w-full">
              <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#e8e3dc]">
                <Image
                  src="/About/About.webp"
                  alt="Dahlia by Élan"
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 90vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </Reveal>

            <div className="w-full pt-6 sm:pt-8 md:pt-10">
              <Reveal>
                <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-black/45 sm:text-xs sm:tracking-[0.4em]">
                  Our Philosophy
                </p>
              </Reveal>

              <Reveal delay={150}>
                <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl">
                  Scent becomes identity.
                </h2>
              </Reveal>

              <div className="mt-6 space-y-4 sm:mt-7 sm:space-y-4">
                <Reveal delay={300}>
                  <p className="text-[13px] font-light leading-6 tracking-wide text-black/65 sm:text-sm sm:leading-7 md:text-base md:leading-8">
                    We believe fragrance has the ability to communicate
                    without words. A certain note can recall a place. A
                    familiar accord can bring back a moment. A particular
                    scent can become unmistakably yours.
                  </p>
                </Reveal>

                <Reveal delay={450}>
                  <p className="text-[13px] font-light leading-6 tracking-wide text-black/65 sm:text-sm sm:leading-7 md:text-base md:leading-8">
                    That is why every Élan fragrance is designed with balance
                    in mind. Notes, textures, contrasts, and atmosphere come
                    together to create compositions that feel expressive
                    without becoming overwhelming.
                  </p>
                </Reveal>

                <Reveal delay={600}>
                  <p className="text-[13px] font-light leading-6 tracking-wide text-black/55 sm:text-sm sm:leading-7 md:text-base md:leading-8">
                    The result is fragrance designed not simply to be noticed,
                    but to be remembered.
                  </p>
                </Reveal>

                <Reveal delay={750}>
                  <p className="text-[13px] font-light leading-6 tracking-wide text-black/65 sm:text-sm sm:leading-7 md:text-base md:leading-8">
                    Beyond the fragrance itself, Élan is about the feeling it leaves
                    behind. We create scents to become part of everyday rituals,
                    quiet moments, and lasting memories, each one carrying a
                    character of its own.
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#171513] px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-32 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.45em] text-white/45 sm:text-xs sm:tracking-[0.5em] md:text-sm">
              The Élan Approach
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-white sm:text-4xl md:text-5xl lg:mt-6 lg:text-6xl">
              Created for individuality.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-white/55 sm:text-sm sm:leading-8 md:mt-8 md:text-base md:leading-9">
              Élan explores fragrance through contrast, allowing different
              compositions to express different sides of character. From
              luminous florals and fresh citrus to warm woods, soft musks,
              spices, and deeper accords, every scent is given its own
              atmosphere and sense of identity.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <div className="mt-12 grid grid-cols-1 border-y border-white/15 sm:mt-16 sm:grid-cols-3">
              <div className="px-5 py-8 sm:border-r sm:border-white/15 sm:px-6 sm:py-10">
                <p className="font-serif text-2xl font-light text-white md:text-3xl">
                  Character
                </p>

                <p className="mt-4 text-xs leading-6 tracking-wide text-white/45">
                  Every fragrance is built around a distinct personality,
                  atmosphere, and sense of presence.
                </p>
              </div>

              <div className="border-t border-white/15 px-5 py-8 sm:border-t-0 sm:border-r sm:border-white/15 sm:px-6 sm:py-10">
                <p className="font-serif text-2xl font-light text-white md:text-3xl">
                  Balance
                </p>

                <p className="mt-4 text-xs leading-6 tracking-wide text-white/45">
                  Notes, textures, and contrasts are considered together to
                  create compositions with depth and harmony.
                </p>
              </div>

              <div className="border-t border-white/15 px-5 py-8 sm:border-t-0 sm:px-6 sm:py-10">
                <p className="font-serif text-2xl font-light text-white md:text-3xl">
                  Presence
                </p>

                <p className="mt-4 text-xs leading-6 tracking-wide text-white/45">
                  Each scent is created to leave an impression that feels
                  personal rather than overwhelming.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-32 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-black/40 sm:text-xs sm:tracking-[0.45em]">
              More Than Fragrance
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              Something that stays with you.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:text-sm sm:leading-8 md:mt-8 md:text-base md:leading-9">
              A fragrance can become part of a morning, an evening, a
              celebration, a journey, or an ordinary moment that unexpectedly
              becomes memorable. Over time, scent can become connected to the
              places we have been and the people we have become.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <p className="mx-auto mt-5 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              That is the space Élan seeks to occupy. Not simply fragrance for
              fragrance's sake, but compositions that can accompany identity,
              mood, memory, and everyday life.
            </p>
          </Reveal>

          <Reveal delay={600}>
            <p className="mx-auto mt-5 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              Because ultimately, the most meaningful scent is the one that
              becomes part of your own story.
            </p>
          </Reveal>

          <Reveal delay={750}>
            <Link
              href="/shop"
              className="group mt-9 inline-flex items-center gap-5 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-black transition-all duration-500 hover:border-black sm:mt-10 sm:text-xs sm:tracking-[0.3em]"
            >
              Explore the collection
              <span className="text-base transition-transform duration-500 group-hover:translate-x-2">
                →
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}