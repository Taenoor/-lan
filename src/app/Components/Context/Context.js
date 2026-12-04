"use client";

import { useEffect, useRef, useState } from "react";

const videos = [
  {
    src: "/videos/Featured-1.mp4",
    name: "Cacao",
    label: "Élan · Cacao",
    heading: (
      <>
        A fragrance,
        <br />
        rich with warmth.
      </>
    ),
    description:
      "Cacao unfolds with the depth of dark cacao, warm amber, and smooth woods, creating a composition that feels rich, intimate, and quietly indulgent.",
    details:
      "Deep gourmand warmth meets refined woody textures, leaving behind a soft and sophisticated presence.",
  },
  {
    src: "/videos/Featured-2.mp4",
    name: "Amande",
    label: "Élan · Amande",
    heading: (
      <>
        Softness,
        <br />
        beautifully composed.
      </>
    ),
    description:
      "Amande blends delicate almond with creamy vanilla, soft woods, and subtle sweetness, creating a fragrance that feels warm, smooth, and comforting.",
    details:
      "A gentle gourmand composition where creamy textures and delicate sweetness create an understated elegance.",
  },
  {
    src: "/videos/Featured-3.mp4",
    name: "Musc",
    label: "Élan · Musc",
    heading: (
      <>
        Quiet,
        <br />
        unmistakably refined.
      </>
    ),
    description:
      "Musc is built around clean, soft musk surrounded by powdery florals, gentle vanilla, and luminous woody textures.",
    details:
      "A restrained composition with a soft presence, designed to feel effortless, intimate, and naturally elegant.",
  },
  {
    src: "/videos/Featured-4.mp4",
    name: "Citréa",
    label: "Élan · Citréa",
    heading: (
      <>
        Brightness,
        <br />
        captured in scent.
      </>
    ),
    description:
      "Citréa opens with vibrant lemon and bergamot, softened by fresh green leaves and delicate cedar for a crisp, luminous character.",
    details:
      "Fresh citrus meets airy greenery and refined woods, creating a fragrance that feels radiant and effortlessly fresh.",
  },
  {
    src: "/videos/Featured-5.mp4",
    name: "Lilas",
    label: "Élan · Lilas",
    heading: (
      <>
        A delicate bloom,
        <br />
        with quiet depth.
      </>
    ),
    description:
      "Lilas brings together soft lilac, violet, pear, and delicate musk in a graceful floral composition with a gentle modern character.",
    details:
      "Powdery florals and soft fruit create an elegant trail that feels delicate without becoming overly sweet.",
  },
];

export default function Context() {
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef(null);

  const currentVideo = videos[current];

  const handleVideoEnd = () => {
    setCurrent((prev) => (prev + 1) % videos.length);
  };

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

  return (
    <section
      ref={sectionRef}
      className="bg-[#f4f3ef] px-4 pb-16 pt-6 sm:px-6 sm:pb-18 sm:pt-8 md:px-10 md:pb-20 md:pt-10 lg:px-14 lg:pb-24 lg:pt-12 xl:px-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid gap-12 sm:gap-14 md:gap-16 lg:grid-cols-2 lg:items-stretch lg:gap-16 xl:gap-24 2xl:gap-28">
          <div
            key={current}
            className={`order-2 mx-auto flex w-full max-w-xl flex-col justify-center text-center transition-all duration-[1000ms] ease-out lg:order-1 lg:mx-0 lg:text-left ${
              visible
                ? "translate-x-0 opacity-100"
                : "translate-x-[-45px] opacity-0"
            }`}
          >
            <div className="mb-4 flex items-center justify-center gap-3 sm:mb-5 sm:gap-4 lg:justify-start">
              <span className="text-[11px] uppercase tracking-[0.32em] text-black/55 sm:text-xs md:text-sm">
                {currentVideo.label}
              </span>
            </div>

            <h2 className="font-serif text-[34px] font-light leading-[1.12] tracking-wide text-black sm:text-[40px] md:text-[44px] lg:text-5xl xl:text-6xl">
              {currentVideo.heading}
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-[13px] font-light leading-7 tracking-wide text-black/60 sm:mt-7 sm:text-sm md:mt-8 md:text-[15px] lg:mx-0 lg:text-[15px] xl:text-base">
              {currentVideo.description}
            </p>

            <p className="mx-auto mt-4 max-w-lg text-[13px] font-light leading-7 tracking-wide text-black/60 sm:mt-5 sm:text-sm md:text-[15px] lg:mx-0 lg:text-[15px] xl:text-base">
              {currentVideo.details}
            </p>

            <div className="mt-8 flex w-full items-center justify-between border-t border-black/15 pt-5 text-left sm:mt-10 sm:pt-6 md:mt-12">
              <span className="text-[8px] uppercase tracking-[0.25em] text-black/50 sm:text-[9px] md:text-[10px]">
                {currentVideo.name} · Eau de Parfum
              </span>

              <span className="text-[8px] uppercase tracking-[0.25em] text-black/40 sm:text-[9px] md:text-[10px]">
                {String(current + 1).padStart(2, "0")} / 05
              </span>
            </div>
          </div>

          <div
            className={`order-1 relative min-h-[320px] overflow-hidden bg-black transition-all duration-[1200ms] ease-out sm:min-h-[400px] md:min-h-[480px] lg:order-2 lg:min-h-0 ${
              visible
                ? "translate-x-0 opacity-100"
                : "translate-x-[45px] opacity-0"
            }`}
          >
            <video
              key={currentVideo.src}
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={handleVideoEnd}
            >
              <source src={currentVideo.src} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}