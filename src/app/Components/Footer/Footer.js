"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState({
    instagram: "",
    pinterest: "",
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch("/api/storefront/settings", {
          cache: "no-store",
        });

        const data = await response.json();

        if (data.success) {
          setSocialLinks({
            instagram: data.settings.instagram || "",
            pinterest: data.settings.pinterest || "",
          });
        }
      } catch (error) {
        console.error("Social links error:", error);
      }
    }

    fetchSettings();
  }, []);

  return (
    <footer className="bg-[#000000] px-5 pt-10 pb-5 sm:px-6 sm:pt-12 sm:pb-6 md:px-12 md:pt-18 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-8 sm:gap-10 sm:pb-10 md:grid-cols-4 md:gap-8">
          <div className="md:col-span-2">
            <h2 className="font-serif font-light text-3xl text-white sm:text-4xl md:text-5xl [font-family:Georgia,serif]">
              Élan
            </h2>

            <p className="mt-3 max-w-md text-[13px] font-light leading-6 text-white/60 sm:mt-4 sm:text-sm sm:leading-7 [font-family:var(--font-poppins),sans-serif]">
              Fragrance, translated into identity. Explore distinctive
              compositions created to express character, mood, and presence.
            </p>

            <Link
              href="/shop"
              className="group mt-5 inline-flex items-center gap-3 border-b border-white/25 pb-2 text-[9px] font-medium uppercase tracking-[1px] text-white transition-all duration-500 hover:border-white sm:mt-6 sm:gap-4 sm:pb-2.5 sm:text-[10px] [font-family:var(--font-poppins),sans-serif]"
            >
              Discover the collection
              <span className="transition-transform duration-500 group-hover:translate-x-2">
                →
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 md:contents">
            <div>
              <h3 className="text-[9px] font-medium uppercase tracking-[1px] text-white sm:text-[10px] [font-family:Georgia,serif]">
                Discover
              </h3>

              <div className="mt-3 flex flex-col gap-2.5 text-[13px] font-light text-white/60 sm:mt-4 sm:gap-3 sm:text-sm [font-family:var(--font-poppins),sans-serif]">
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>

                <Link href="/about" className="transition-colors hover:text-white">
                  About
                </Link>

                <Link href="/shop" className="transition-colors hover:text-white">
                  Shop
                </Link>

                <Link href="/women" className="transition-colors hover:text-white">
                  Women
                </Link>

                <Link href="/men" className="transition-colors hover:text-white">
                  Men
                </Link>

                <Link href="/unisex" className="transition-colors hover:text-white">
                  Unisex
                </Link>

                <Link href="/signature" className="transition-colors hover:text-white">
                  Signature
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-[9px] font-medium uppercase tracking-[1px] text-white sm:text-[10px] [font-family:Georgia,serif]">
                Information
              </h3>

              <div className="mt-3 flex flex-col gap-2.5 text-[13px] font-light text-white/60 sm:mt-4 sm:gap-3 sm:text-sm [font-family:var(--font-poppins),sans-serif]">
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact
                </Link>

                <a href="/shipping-delivery" className="transition-colors hover:text-white">
                  Shipping & Delivery
                </a>

                <a href="/return-exchange" className="transition-colors hover:text-white">
                  Return & Exchange
                </a>

                <a href="/privacy-policy" className="transition-colors hover:text-white">
                  Privacy Policy
                </a>

                <a href="/terms-conditions" className="transition-colors hover:text-white">
                  Terms & Conditions
                </a>

                <a href="/faqs" className="transition-colors hover:text-white">
                  FAQs
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 border-b border-white/15 py-6 sm:gap-6 sm:py-7 md:grid md:grid-cols-3 md:items-center">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[1px] text-white sm:text-[10px] [font-family:Georgia,serif]">
              Follow Élan
            </p>

            <div className="mt-2.5 flex gap-4 text-[11px] font-light text-white/60 sm:mt-3 sm:gap-5 sm:text-xs [font-family:var(--font-poppins),sans-serif]">
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Instagram
                </a>
              )}

              {socialLinks.pinterest && (
                <a
                  href={socialLinks.pinterest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Pinterest
                </a>
              )}
            </div>
          </div>

          <div className="text-left md:text-center">
            <p className="text-[9px] font-light uppercase tracking-[1px] text-white/40 sm:text-[10px] [font-family:var(--font-poppins),sans-serif]">
              Scent · Identity · Presence
            </p>
          </div>

          <div className="hidden text-left md:block md:text-right">
            <p className="text-[10px] font-light uppercase tracking-[1px] text-white/40 [font-family:var(--font-poppins),sans-serif]">
              Crafted for individuality
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 text-[9px] font-light tracking-[1px] text-white/40 sm:pt-5 sm:text-[10px] [font-family:var(--font-poppins),sans-serif]">
          <p>© 2026 Élan. All rights reserved.</p>
          <p>Élan Fragrances</p>
        </div>
      </div>
    </footer>
  );
}