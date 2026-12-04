"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
      }}
      className={`transition-all duration-1000 ease-out ${
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-8 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

const shippingSections = [
  {
    number: "01",
    title: "Order Processing",
    text: "Every Élan order is carefully prepared before it leaves our house. Orders are typically processed within 1–3 business days. Orders placed on weekends or public holidays will begin processing on the next business day.",
  },
  {
    number: "02",
    title: "Standard Delivery",
    text: "Standard international delivery generally takes 5–10 business days after your order has been processed. Delivery times may vary depending on your destination, local carrier services, customs procedures, and seasonal demand.",
  },
  {
    number: "03",
    title: "Express Delivery",
    text: "Express delivery is available to selected destinations and generally takes 2–5 business days after processing. Availability and delivery estimates are shown at checkout where this service is offered.",
  },
  {
    number: "04",
    title: "Tracking Your Order",
    text: "Once your order has been dispatched, you will receive a confirmation email containing tracking information when tracking is available for your destination. Please allow a short period for the carrier's tracking system to update.",
  },
  {
    number: "05",
    title: "International Orders",
    text: "Élan ships to destinations around the world where fragrance delivery is permitted. International orders may be subject to customs clearance, import duties, taxes, or other charges imposed by the destination country. These charges are the responsibility of the recipient unless otherwise stated at checkout.",
  },
  {
    number: "06",
    title: "Delivery Delays",
    text: "While we work with trusted delivery partners, some delays may occur because of customs inspections, weather, public holidays, carrier disruptions, or circumstances outside our control. We appreciate your patience if your order takes longer than the estimated delivery window.",
  },
];

export default function ShippingDeliveryPage() {
  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              Élan Worldwide
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              Shipping & Delivery
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              From our house to yours. Élan delivers fragrances worldwide,
              with every order prepared carefully and sent with the same
              attention to detail as the fragrance itself.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#eeeae4] px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-28 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 sm:gap-14 md:gap-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20 xl:gap-28">
            <div>
              <Reveal>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em]">
                  At a glance
                </p>
              </Reveal>

              <Reveal delay={150}>
                <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl">
                  Worldwide,
                  <br />
                  thoughtfully delivered.
                </h2>
              </Reveal>

              <Reveal delay={300}>
                <p className="mt-7 max-w-md text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                  We carefully prepare every order before it begins its
                  journey. Delivery estimates depend on your destination and
                  the service selected at checkout.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 border-t border-black/10 sm:grid-cols-2">
              <Reveal delay={200}>
                <div className="border-b border-black/10 py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Processing
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    1–3
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    business days
                  </p>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="border-b border-black/10 py-7 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Standard
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    5–10
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    business days
                  </p>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Express
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    2–5
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    business days
                  </p>
                </div>
              </Reveal>

              <Reveal delay={500}>
                <div className="border-t border-black/10 py-7 sm:border-t-0 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Coverage
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Global
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    selected destinations
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-28 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="text-center">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
                Delivery Information
              </p>

              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:text-6xl">
                Everything you need to know.
              </h2>
            </div>
          </Reveal>

          <div className="mx-auto mt-14 max-w-5xl border-t border-black/10 sm:mt-16 md:mt-20">
            {shippingSections.map((section, index) => (
              <Reveal key={section.number} delay={index * 100}>
                <div className="grid gap-4 border-b border-black/10 py-8 sm:grid-cols-[45px_180px_1fr] sm:gap-5 sm:py-9 md:grid-cols-[45px_180px_1fr] md:gap-6 md:py-10 lg:grid-cols-[55px_210px_1fr] lg:gap-7 lg:py-11 xl:grid-cols-[60px_230px_1fr] xl:gap-8">
                  <p className="pt-1 text-xs font-medium tracking-wide text-black/35">
                    {section.number}
                  </p>

                  <h3 className="font-serif text-xl font-light leading-tight tracking-wide text-black sm:text-2xl md:text-2xl lg:text-3xl">
                    {section.title}
                  </h3>

                  <p className="max-w-xl text-[12px] font-light leading-6 tracking-wide text-black/60 sm:text-[13px] sm:leading-7 md:text-sm md:leading-7 lg:text-[15px] lg:leading-8">
                    {section.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#eeeae4] px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-28 lg:px-14 lg:py-32 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
              A final note
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              Your fragrance is on its way.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              If you have questions about an order or need help with delivery,
              our team is here to assist.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <Link
              href="/contact"
              className="group mt-9 inline-flex items-center gap-5 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black transition-all duration-500 hover:border-black sm:mt-10 sm:text-xs sm:tracking-[0.2em]"
            >
              Contact Élan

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