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
      { threshold: 0.15 }
    );

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-[1000ms] ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function FloatingInput({ id, label, type = "text", required = false }) {
  return (
    <div className="relative">
      <input
        id={id}
        name={id}
        type={type}
        placeholder=" "
        required={required}
        maxLength={id === "email" ? 254 : 150}
        autoComplete={
          id === "name" ? "name" : id === "email" ? "email" : "off"
        }
        className="peer w-full rounded-[14px] border border-black/15 bg-white px-4 py-4 text-[13px] tracking-wide text-black outline-none transition-all duration-300 focus:border-black sm:px-5 sm:py-5 sm:text-sm"
      />

      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 bg-white px-2 text-[13px] tracking-wide text-black/40 transition-all duration-300 peer-focus:top-0 peer-focus:text-[11px] peer-focus:text-black peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[11px] sm:left-4 sm:text-sm sm:peer-focus:text-xs sm:peer-[:not(:placeholder-shown)]:text-xs"
      >
        {label}
      </label>
    </div>
  );
}

function FloatingTextarea({ id, label }) {
  return (
    <div className="relative">
      <textarea
        id={id}
        name={id}
        rows="7"
        maxLength={5000}
        required
        placeholder=" "
        className="peer w-full resize-none rounded-[14px] border border-black/15 bg-white px-4 py-4 text-[13px] leading-7 tracking-wide text-black outline-none transition-all duration-300 focus:border-black sm:px-5 sm:py-5 sm:text-sm"
      />

      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3 top-5 bg-white px-2 text-[13px] tracking-wide text-black/40 transition-all duration-300 peer-focus:top-0 peer-focus:text-[11px] peer-focus:text-black peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[11px] sm:left-4 sm:top-6 sm:text-sm sm:peer-focus:text-xs sm:peer-[:not(:placeholder-shown)]:text-xs"
      >
        {label}
      </label>
    </div>
  );
}

export default function ContactPage() {
  const [contact, setContact] = useState({
    email: "",
    phone: "",
    whatsapp: "",
    address: "",
    instagram: "",
    pinterest: "",
  });

  const [sending, setSending] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    async function fetchContact() {
      try {
        const response = await fetch("/api/store/contact");
        const data = await response.json();

        if (response.ok && data.success) {
          setContact(data.contact);
        }
      } catch (error) {
        console.error("Failed to load contact information:", error);
      }
    }

    fetchContact();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (sending) return;

    setSending(true);
    setFormMessage("");
    setFormSuccess(false);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
      website: formData.get("website"),
    };

    try {
      const response = await fetch("/api/store/contact-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      setFormSuccess(true);
      setFormMessage("Your message has been sent successfully.");
      form.reset();
    } catch (error) {
      setFormSuccess(false);
      setFormMessage(
        error.message || "We couldn't send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");

  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-20 sm:px-7 sm:pb-24 sm:pt-24 md:px-10 md:pb-28 md:pt-28 lg:px-14 lg:pb-32 lg:pt-32 xl:px-20 xl:pt-36">
        <div className="mx-auto max-w-6xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/45 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              Contact Élan
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h1 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-wide text-black sm:text-5xl md:mt-6 md:text-7xl lg:text-8xl">
              Get in touch.
            </h1>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-7 tracking-wide text-black/60 sm:mt-8 sm:text-base sm:leading-8 md:text-lg md:leading-9">
              Whether you have a question about a fragrance, an order, or
              simply want to reach the house of Élan, we would love to hear
              from you.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#eeeae4] px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-28 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto grid max-w-6xl gap-12 sm:gap-14 md:gap-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 xl:gap-24">
          <div className="w-full">
            <Reveal delay={150}>
              <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-5xl">
                We are here to listen.
              </h2>
            </Reveal>

            <Reveal delay={300}>
              <p className="mt-7 max-w-xl text-[13px] font-light leading-7 tracking-wide text-black/65 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
                Every fragrance begins with a conversation between scent,
                memory, and identity. If you have something to ask, share, or
                discover, our team is always happy to hear from you.
              </p>
            </Reveal>

            <div className="mt-10 space-y-7 sm:mt-12 sm:space-y-8">
              {contact.email && (
                <Reveal delay={450}>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
                      Email
                    </p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-2 inline-block break-all text-[13px] tracking-wide text-black transition-opacity duration-300 hover:opacity-50 sm:mt-3 sm:text-sm md:text-base"
                    >
                      {contact.email}
                    </a>
                  </div>
                </Reveal>
              )}

              {(contact.phone || contact.whatsapp) && (
                <div className="grid grid-cols-2 gap-5">
                  {contact.phone && (
                    <Reveal delay={500}>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
                          Phone
                        </p>
                        <a
                          href={`tel:${contact.phone}`}
                          className="mt-2 inline-block break-all text-[13px] tracking-wide text-black transition-opacity duration-300 hover:opacity-50 sm:mt-3 sm:text-sm md:text-base"
                        >
                          {contact.phone}
                        </a>
                      </div>
                    </Reveal>
                  )}

                  {contact.whatsapp && (
                    <Reveal delay={550}>
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
                          WhatsApp
                        </p>
                        <a
                          href={`https://wa.me/${whatsappNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block break-all text-[13px] tracking-wide text-black transition-opacity duration-300 hover:opacity-50 sm:mt-3 sm:text-sm md:text-base"
                        >
                          {contact.whatsapp}
                        </a>
                      </div>
                    </Reveal>
                  )}
                </div>
              )}

              {contact.address && (
                <Reveal delay={600}>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
                      Address
                    </p>
                    <p className="mt-2 text-[13px] leading-7 tracking-wide text-black sm:mt-3 sm:text-sm md:text-base">
                      {contact.address}
                    </p>
                  </div>
                </Reveal>
              )}

              {(contact.instagram || contact.pinterest) && (
                <Reveal delay={650}>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em]">
                      Social Links
                    </p>
                    <div className="mt-2 flex flex-wrap gap-5 text-[13px] tracking-wide text-black sm:mt-3 sm:gap-6 sm:text-sm">
                      {contact.instagram && (
                        <a
                          href={contact.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-opacity duration-300 hover:opacity-50"
                        >
                          Instagram
                        </a>
                      )}

                      {contact.pinterest && (
                        <a
                          href={contact.pinterest}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-opacity duration-300 hover:opacity-50"
                        >
                          Pinterest
                        </a>
                      )}
                    </div>
                  </div>
                </Reveal>
              )}
            </div>
          </div>

          <Reveal delay={200} className="w-full">
            <div className="rounded-[20px] border border-black/10 bg-white/70 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:rounded-[24px] sm:p-8 md:p-10 lg:p-10 xl:p-12">
              <div className="mb-8 sm:mb-9">
                <p className="text-xs font-medium uppercase tracking-wide text-black/40">
                  Send a message
                </p>

                <h3 className="mt-3 font-serif text-2xl font-light tracking-wide text-black sm:text-3xl md:text-4xl">
                  Let&apos;s talk.
                </h3>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
                  <FloatingInput id="name" label="Your name" required />

                  <FloatingInput
                    id="email"
                    label="Your email"
                    type="email"
                    required
                  />
                </div>

                <div className="mt-5 sm:mt-6">
                  <FloatingInput
                    id="subject"
                    label="What can we help with?"
                    required
                  />
                </div>

                <div className="mt-5 sm:mt-6">
                  <FloatingTextarea id="message" label="Your message" />
                </div>

                <input
                  type="text"
                  name="website"
                  tabIndex="-1"
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                {formMessage && (
                  <p
                    role="status"
                    className={`mt-5 text-sm leading-6 ${
                      formSuccess ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {formMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="group mt-7 inline-flex items-center gap-4 rounded-full border border-black bg-black px-6 py-3.5 text-xs font-medium uppercase tracking-wide text-white transition-all duration-500 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50 sm:mt-8 sm:gap-5 sm:px-7"
                >
                  {sending ? "Sending..." : "Send Message"}

                  <span className="text-base transition-transform duration-500 group-hover:translate-x-2">
                    {sending ? "..." : "→"}
                  </span>
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-7 sm:py-24 md:px-10 md:py-28 lg:px-14 lg:py-36 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-black/40 sm:text-xs sm:tracking-[0.2em] md:text-sm">
              Discover Élan
            </p>
          </Reveal>

          <Reveal delay={150}>
            <h2 className="mt-5 font-serif text-3xl font-light leading-tight tracking-wide text-black sm:text-4xl md:text-6xl">
              Find the scent that feels like you.
            </h2>
          </Reveal>

          <Reveal delay={300}>
            <p className="mx-auto mt-7 max-w-2xl text-[13px] font-light leading-7 tracking-wide text-black/55 sm:mt-8 sm:text-sm sm:leading-8 md:text-base md:leading-9">
              Explore distinctive compositions created around character,
              atmosphere, memory, and individuality.
            </p>
          </Reveal>

          <Reveal delay={450}>
            <Link
              href="/shop"
              className="group mt-9 inline-flex items-center gap-5 border-b border-black/30 pb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black transition-all duration-500 hover:border-black sm:mt-10 sm:text-xs sm:tracking-[0.2em]"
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