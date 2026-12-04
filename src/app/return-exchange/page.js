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

const returnSections = [
  {
    number: "01",
    title: "Return Window",
    text: "If your purchase is eligible for a return, you may request one within 14 days of receiving your order. Please contact Élan before sending anything back so our team can guide you through the return process.",
  },
  {
    number: "02",
    title: "Condition of Items",
    text: "For hygiene and quality reasons, fragrances must be returned unopened, unused, and in their original packaging. Items that have been sprayed, worn, altered, or damaged after delivery may not be eligible for return.",
  },
  {
    number: "03",
    title: "Starting a Return",
    text: "To begin a return, contact our team with your order number, the item you wish to return, and the reason for your request. We will provide the return instructions and any information needed before the parcel is sent back.",
  },
  {
    number: "04",
    title: "Exchanges",
    text: "Exchanges may be available for eligible unopened fragrances, subject to stock availability. If the replacement fragrance has a different price, the difference may need to be settled before the exchange is completed.",
  },
  {
    number: "05",
    title: "Refunds",
    text: "Once a returned item has been received and inspected, an approved refund will be issued to the original payment method. Please allow additional time for your bank or payment provider to process the refund.",
  },
  {
    number: "06",
    title: "Return Shipping",
    text: "Unless an item arrives damaged, defective, or incorrect, return shipping costs are generally the responsibility of the customer. We recommend using a tracked service and keeping your shipping receipt until the return has been completed.",
  },
];

export default function ReturnsPage() {
  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              The Élan Promise
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              Return & Exchange
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              We want every Élan experience to feel considered from the
              moment your order arrives. If something is not quite right,
              our team is here to help.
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
                  A considered
                  <br />
                  return experience.
                </h2>
              </Reveal>

              <Reveal delay={300}>
                <p className="mt-7 max-w-md text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                  Every return is handled individually so we can make sure
                  your experience with Élan remains as thoughtful as the
                  fragrance itself.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 border-t border-black/10 sm:grid-cols-2">
              <Reveal delay={200}>
                <div className="border-b border-black/10 py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Return Window
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    14
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    days from delivery
                  </p>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="border-b border-black/10 py-7 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Condition
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Unopened
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    original packaging
                  </p>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Exchanges
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Available
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    subject to availability
                  </p>
                </div>
              </Reveal>

              <Reveal delay={500}>
                <div className="border-t border-black/10 py-7 sm:border-t-0 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Refunds
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Original
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    payment method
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
                Return Information
              </p>

              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:text-6xl">
                Everything you need to know.
              </h2>
            </div>
          </Reveal>

          <div className="mx-auto mt-14 max-w-5xl border-t border-black/10 sm:mt-16 md:mt-20">
            {returnSections.map((section, index) => (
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
              Need assistance?
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              Let&apos;s make it right.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              If you are unsure whether your order is eligible for a return
              or exchange, our team will be happy to help you understand the
              next steps.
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