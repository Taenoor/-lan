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

const privacySections = [
  {
    number: "01",
    title: "Information We Collect",
    text: "When you visit Élan, place an order, contact us, or interact with our website, we may collect information such as your name, email address, shipping details, billing information, order details, and information you choose to provide when communicating with us.",
  },
  {
    number: "02",
    title: "How We Use Your Information",
    text: "We use the information we collect to process and deliver orders, provide customer support, communicate about purchases, improve our website and services, and maintain the security and functionality of the Élan experience.",
  },
  {
    number: "03",
    title: "Payments & Transactions",
    text: "Payment information is handled through the payment provider used during checkout. Élan does not intentionally store complete payment card details on our own systems. Payment providers may process information according to their own privacy policies and security practices.",
  },
  {
    number: "04",
    title: "Cookies & Website Data",
    text: "Our website may use cookies and similar technologies to remember preferences, understand how visitors use the site, maintain essential website functions, and improve the overall browsing experience. You may be able to manage certain cookie preferences through your browser settings.",
  },
  {
    number: "05",
    title: "Sharing Information",
    text: "We may share necessary information with trusted service providers who help us operate Élan, including payment providers, shipping partners, website services, analytics providers, and customer support services. We do not sell personal information as a source of revenue.",
  },
  {
    number: "06",
    title: "Data Security",
    text: "We take reasonable measures to protect personal information against unauthorized access, loss, misuse, or alteration. However, no online service can guarantee absolute security, and information transmitted over the internet may carry inherent risks.",
  },
  {
    number: "07",
    title: "Your Choices",
    text: "Depending on where you live, you may have rights concerning your personal information, such as requesting access, correction, deletion, or information about how your data is used. You can also contact us if you have questions about the personal information associated with your interactions with Élan.",
  },
  {
    number: "08",
    title: "Policy Updates",
    text: "We may occasionally update this Privacy Policy to reflect changes to our website, services, or privacy practices. When changes are made, the updated version will be published on this page with a revised effective date.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              Your Privacy
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              Privacy Policy
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              Your trust matters to Élan. This policy explains what
              information we collect, how we use it, and the choices you have
              when you interact with our website.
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
                  Privacy,
                  <br />
                  thoughtfully handled.
                </h2>
              </Reveal>

              <Reveal delay={300}>
                <p className="mt-7 max-w-md text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                  We collect only the information needed to provide our
                  services, process orders, communicate with you, and improve
                  the Élan experience.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 border-t border-black/10 sm:grid-cols-2">
              <Reveal delay={200}>
                <div className="border-b border-black/10 py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Payments
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Secure
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    through payment providers
                  </p>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="border-b border-black/10 py-7 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Information
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Protected
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    with reasonable safeguards
                  </p>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="py-7 sm:border-r sm:pr-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Sharing
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Limited
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    only when needed
                  </p>
                </div>
              </Reveal>

              <Reveal delay={500}>
                <div className="border-t border-black/10 py-7 sm:border-t-0 sm:pl-8 md:py-9">
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40">
                    Your Data
                  </p>
                  <p className="mt-3 font-serif text-3xl font-light tracking-wide text-black sm:text-4xl">
                    Your Choice
                  </p>
                  <p className="mt-1 text-xs tracking-wide text-black/50 sm:text-sm">
                    subject to applicable rights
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
                Privacy Information
              </p>

              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl lg:text-6xl">
                How we handle your information.
              </h2>
            </div>
          </Reveal>

          <div className="mx-auto mt-14 max-w-5xl border-t border-black/10 sm:mt-16 md:mt-20">
            {privacySections.map((section, index) => (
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
              Questions about privacy?
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              We are here to help.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              If you have a question about your personal information or how
              Élan handles your data, please reach out to our team.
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