"use client";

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

const faqSections = [
  {
    number: "01",
    title: "Where does Élan deliver?",
    text: "Élan offers delivery to selected destinations worldwide where fragrance shipping is permitted. Delivery availability may vary depending on local regulations, carrier restrictions, and destination requirements.",
  },
  {
    number: "02",
    title: "How long does delivery take?",
    text: "Orders are generally processed within 1–3 business days. Standard delivery typically takes 5–10 business days after processing, while express delivery may take approximately 2–5 business days depending on the destination.",
  },
  {
    number: "03",
    title: "How can I track my order?",
    text: "When tracking is available for your shipment, tracking information will be provided once your order has been dispatched. Please allow some time for the carrier's tracking system to update after dispatch.",
  },
  {
    number: "04",
    title: "Can I return or exchange a fragrance?",
    text: "Returns and exchanges may be available within 14 days of delivery, provided the product meets the applicable return conditions. Fragrances generally need to remain unopened and in their original packaging.",
  },
  {
    number: "05",
    title: "Can I change or cancel my order?",
    text: "If you need to change or cancel an order, please contact Élan as soon as possible. Once an order has entered processing or has been dispatched, changes or cancellations may no longer be possible.",
  },
  {
    number: "06",
    title: "Are the fragrances authentic?",
    text: "Yes. All fragrances offered through the Élan website are presented as Élan products and are supplied as part of the Élan collection. Product details and presentation may vary slightly from images depending on display settings and packaging updates.",
  },
  {
    number: "07",
    title: "What payment methods are accepted?",
    text: "Available payment methods are shown during checkout and may vary depending on your destination and the payment options supported at the time of purchase. Payment must be successfully completed before an order can be processed unless otherwise stated.",
  },
  {
    number: "08",
    title: "Will I have to pay customs or import charges?",
    text: "International orders may be subject to customs duties, import taxes, or other charges imposed by the destination country. Where applicable, these charges are generally the responsibility of the recipient unless otherwise stated.",
  },
  {
    number: "09",
    title: "How should I store my fragrance?",
    text: "For the best experience, keep your fragrance in a cool, dry place away from direct sunlight, excessive heat, and major temperature changes. Keeping the bottle properly closed when not in use can also help preserve the fragrance.",
  },
  {
    number: "10",
    title: "How can I contact Élan?",
    text: "For questions about an order, product, delivery, returns, or anything else related to Élan, you can reach us through our Contact page. We will be happy to help with your enquiry.",
  },
];

export default function FAQsPage() {
  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              Need to Know
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              FAQs
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              Answers to the questions we hear most often about Élan
              fragrances, orders, delivery, returns, and your experience with
              us.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.18em] text-black/35 sm:mt-8 sm:text-xs sm:tracking-[0.2em]">
              Frequently Asked Questions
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
                  Everything you need,
                  <br />
                  simply answered.
                </h2>
              </Reveal>

              <Reveal delay={300}>
                <p className="mt-7 max-w-md text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                  From choosing a fragrance to receiving your order, here are
                  the essential details to make your Élan experience clear and
                  effortless.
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
                    1–3 Days
                  </p>

                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    before dispatch
                  </p>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="border-b border-black/10 py-7 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Delivery
                  </p>

                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Worldwide
                  </p>

                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    selected destinations
                  </p>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Returns
                  </p>

                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    14 Days
                  </p>

                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    from delivery
                  </p>
                </div>
              </Reveal>

              <Reveal delay={500}>
                <div className="border-t border-black/10 py-7 sm:border-t-0 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Support
                  </p>

                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Here to Help
                  </p>

                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    whenever you need us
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
                Frequently Asked
              </p>

              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:text-6xl">
                The answers behind the experience.
              </h2>
            </div>
          </Reveal>

          <div className="mx-auto mt-14 max-w-5xl border-t border-black/10 sm:mt-16 md:mt-20">
            {faqSections.map((section, index) => (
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
              Élan Fragrances
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              Have a question?
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              If you could not find what you were looking for, our team is
              here to help with anything you need.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <a
              href="mailto:hello@elanfragrances.com"
              className="group mt-9 inline-flex items-center gap-5 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black transition-all duration-500 hover:border-black sm:mt-10 sm:text-xs sm:tracking-[0.2em]"
            >
              Email Élan

              <span className="text-base transition-transform duration-500 group-hover:translate-x-2">
                →
              </span>
            </a>
          </Reveal>
        </div>
      </section>
    </main>
  );
}