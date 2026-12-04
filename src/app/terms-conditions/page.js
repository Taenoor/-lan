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
{children} </div>
);
}

const termsSections = [
{
number: "01",
title: "Using Our Website",
text: "By accessing the Élan website, you agree to use it for lawful purposes and in a way that does not interfere with the operation, security, or availability of the website. You must not attempt to gain unauthorized access to any part of the website or its systems.",
},
{
number: "02",
title: "Products & Availability",
text: "We aim to keep product descriptions, images, prices, and availability accurate and up to date. Colours, packaging, and other visual details may appear slightly different depending on your device or display. Products are subject to availability and may be changed or discontinued without prior notice.",
},
{
number: "03",
title: "Orders & Payments",
text: "When placing an order, you are responsible for providing accurate and complete information. Orders are subject to acceptance and product availability. Prices shown on the website may be updated from time to time. Payment must be successfully completed before an order can be processed unless otherwise stated.",
},
{
number: "04",
title: "Shipping & Delivery",
text: "Delivery times are estimates and may vary depending on destination, customs procedures, weather, holidays, carrier delays, or other circumstances outside our control. Please review our Shipping & Delivery policy for additional information about processing and delivery.",
},
{
number: "05",
title: "Returns & Exchanges",
text: "Returns and exchanges are handled according to our Returns & Exchanges policy. Products must meet the applicable return conditions, and certain items may not be eligible for return or exchange. Please review the full policy before sending an item back.",
},
{
number: "06",
title: "Intellectual Property",
text: "The Élan name, logo, website design, photography, written content, graphics, product presentation, and other original materials are owned by or licensed to Élan unless otherwise stated. These materials may not be copied, reproduced, modified, or distributed without appropriate permission.",
},
{
number: "07",
title: "Website Content",
text: "We make reasonable efforts to provide accurate information, but we do not guarantee that every piece of website content will always be complete, current, or free from errors. We may correct, update, or change content at any time.",
},
{
number: "08",
title: "Limitation of Liability",
text: "To the extent permitted by applicable law, Élan is not responsible for losses arising from temporary website interruptions, events outside our reasonable control, or reliance on information that may have changed after publication.",
},
{
number: "09",
title: "Changes to These Terms",
text: "We may update these Terms & Conditions from time to time to reflect changes to our website, services, or policies. When changes are made, the updated version will be published on this page with a revised effective date.",
},
];

export default function TermsConditionsPage() {
return ( <main className="bg-white"> <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36"> <div className="mx-auto max-w-5xl text-center"> <Reveal> <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
The Élan Standard </p> </Reveal>
      <Reveal delay={150}>
        <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
          Terms & Conditions
        </h1>
      </Reveal>

      <Reveal delay={300}>
        <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
          These terms explain the conditions that apply when you browse,
          access, or purchase from the Élan website.
        </p>
      </Reveal>

      <Reveal delay={450}>
        <p className="mt-7 text-[10px] font-medium uppercase tracking-[0.18em] text-black/35 sm:mt-8 sm:text-xs sm:tracking-[0.2em]">
          Effective September 2026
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
              Clear terms,
              <br />
              thoughtfully written.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mt-7 max-w-md text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              Our terms provide a clear framework for using the Élan
              website, placing orders, purchasing products, and interacting
              with our services.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 border-t border-black/10 sm:grid-cols-2">
          <Reveal delay={200}>
            <div className="border-b border-black/10 py-7 sm:border-r sm:pr-8 md:py-9">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                Website
              </p>

              <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                Fair Use
              </p>

              <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                respectful and lawful access
              </p>
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="border-b border-black/10 py-7 sm:pl-8 md:py-9">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                Orders
              </p>

              <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                Confirmed
              </p>

              <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                subject to acceptance
              </p>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="py-7 sm:border-r sm:pr-8 md:py-9">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                Returns
              </p>

              <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                Protected
              </p>

              <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                under our return policy
              </p>
            </div>
          </Reveal>

          <Reveal delay={500}>
            <div className="border-t border-black/10 py-7 sm:border-t-0 sm:pl-8 md:py-9">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                Updates
              </p>

              <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                Transparent
              </p>

              <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                changes published here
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
            Terms of Use
          </p>

          <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:text-6xl">
            The framework behind your Élan experience.
          </h2>
        </div>
      </Reveal>

      <div className="mx-auto mt-14 max-w-5xl border-t border-black/10 sm:mt-16 md:mt-20">
        {termsSections.map((section, index) => (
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
          Fragrance, with intention.
        </h2>
      </Reveal>

      <Reveal delay={300}>
        <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
          Explore the Élan collection and discover fragrances created to
          become part of your identity.
        </p>
      </Reveal>

      <Reveal delay={450}>
        <a
          href="/shop"
          className="group mt-9 inline-flex items-center gap-5 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black transition-all duration-500 hover:border-black sm:mt-10 sm:text-xs sm:tracking-[0.2em]"
        >
          Explore the collection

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
