"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Search,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  LayoutDashboard,
} from "lucide-react";
import { useCart } from "../Cart/CartContext";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFragranceOpen, setMobileFragranceOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [user, setUser] = useState(null);
  const { openCart, cartCount } = useCart();

  const checkSession = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      if (!response.ok) {
        setUser(null);
        return;
      }

      const data = await response.json();
      setUser(data?.success ? data.user ?? null : null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        const data = await response.json();

        if (active) {
          setUser(
            response.ok && data?.success ? data.user ?? null : null
          );
        }
      } catch {
        if (active) setUser(null);
      }
    }

    const handleSessionChange = () => {
      checkSession();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkSession();
      }
    };

    loadSession();

    window.addEventListener("elan-session-changed", handleSessionChange);
    window.addEventListener("focus", handleSessionChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;
      window.removeEventListener("elan-session-changed", handleSessionChange);
      window.removeEventListener("focus", handleSessionChange);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [checkSession]);

  useEffect(() => {
    if (!searchOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchOpen]);

  useEffect(() => {
    const query = searchQuery.trim();

    if (!searchOpen || !query) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError(false);
      return;
    }

    const controller = new AbortController();

    setSearchLoading(true);
    setSearchError(false);

    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/products?search=${encodeURIComponent(query)}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Unable to search fragrances.");
        }

        const data = await response.json();
        setSearchResults(data.products || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSearchError(true);
          setSearchResults([]);
          console.error("Fragrance search error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery, searchOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileFragranceOpen(false);
  };

  const openSearch = () => {
    closeMobileMenu();
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <>
      <nav className="relative z-50 w-full border-b border-black/10 bg-white">
        <div className="flex h-[76px] items-center justify-between px-4 sm:px-6 md:h-[88px] md:px-8 lg:h-[100px] lg:px-12 xl:px-16">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="flex h-full shrink-0 items-center"
          >
            <img
              src="/Site/Logo.png"
              alt="Élan"
              className="h-[88px] w-auto object-contain sm:h-[98px] md:h-[112px] lg:h-[137px]"
            />
          </Link>

          <div className="hidden items-center gap-7 lg:flex xl:gap-10 2xl:gap-12">
            <Link
              href="/"
              className="group relative whitespace-nowrap py-3 text-[14px] font-normal tracking-[0.08em] text-black xl:text-[15px]"
            >
              HOME
              <span className="absolute bottom-0 left-0 h-px w-0 bg-black transition-all duration-500 ease-out group-hover:w-full" />
            </Link>

            <div className="group relative">
              <button
                type="button"
                className="relative flex items-center gap-2 whitespace-nowrap py-3 text-[14px] font-normal tracking-[0.08em] text-black xl:text-[15px]"
              >
                FRAGRANCES
                <ChevronDown
                  size={15}
                  strokeWidth={1.4}
                  className="transition-transform duration-500 group-hover:rotate-180"
                />
                <span className="absolute bottom-0 left-0 h-px w-0 bg-black transition-all duration-500 ease-out group-hover:w-full" />
              </button>

              <div className="invisible absolute left-1/2 top-full z-50 w-52 -translate-x-1/2 translate-y-4 border border-black/10 bg-white py-4 opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition-all duration-500 ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                {[
                  ["MEN", "/men"],
                  ["WOMEN", "/women"],
                  ["UNISEX", "/unisex"],
                  ["SIGNATURE", "/signature"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    className="group/item relative mx-6 block py-3 text-[14px] font-normal tracking-[0.08em] text-black"
                  >
                    {label}
                    <span className="absolute bottom-1 left-0 h-px w-0 bg-black transition-all duration-300 ease-out group-hover/item:w-full" />
                  </Link>
                ))}
              </div>
            </div>

            {[
              ["SHOP", "/shop"],
              ["ABOUT US", "/about"],
              ["CONTACT US", "/contact"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="group relative whitespace-nowrap py-3 text-[14px] font-normal tracking-[0.08em] text-black xl:text-[15px]"
              >
                {label}
                <span className="absolute bottom-0 left-0 h-px w-0 bg-black transition-all duration-500 ease-out group-hover:w-full" />
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 sm:gap-5 md:gap-6 lg:gap-7">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                aria-label="Admin Dashboard"
                title="Admin Dashboard"
                className="flex items-center justify-center text-black transition-opacity duration-300 hover:opacity-50"
              >
                <LayoutDashboard
                  size={22}
                  strokeWidth={1.4}
                  className="sm:h-[23px] sm:w-[23px] md:h-6 md:w-6 lg:h-[25px] lg:w-[25px]"
                />
              </Link>
            )}

            <Link
              href={user?.name ? "/account/profile" : "/account"}
              aria-label={user?.name ? `Account for ${user.name}` : "Account"}
              className="flex items-center justify-center text-black transition-opacity duration-300 hover:opacity-50"
            >
              {user?.name?.trim() ? (
                <span className="text-[22px] font-light leading-none text-black sm:text-[23px] md:text-2xl lg:text-[25px]">
                  {user.name.trim().charAt(0).toUpperCase()}
                </span>
              ) : (
                <UserRound
                  size={22}
                  strokeWidth={1.4}
                  className="sm:h-[23px] sm:w-[23px] md:h-6 md:w-6 lg:h-[25px] lg:w-[25px]"
                />
              )}
            </Link>

            <button
              type="button"
              onClick={openSearch}
              aria-label="Search perfumes"
              className="text-black transition-opacity duration-300 hover:opacity-50"
            >
              <Search
                size={23}
                strokeWidth={1.4}
                className="sm:h-6 sm:w-6 md:h-[25px] md:w-[25px] lg:h-[27px] lg:w-[27px]"
              />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${cartCount} items`}
              className="relative text-black transition-opacity duration-300 hover:opacity-50"
            >
              <ShoppingBag
                size={23}
                strokeWidth={1.4}
                className="sm:h-6 sm:w-6 md:h-[25px] md:w-[25px] lg:h-[26px] lg:w-[26px]"
              />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black px-1 text-[10px] leading-none text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex text-black transition-opacity duration-300 hover:opacity-50 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X
                  size={25}
                  strokeWidth={1.4}
                  className="sm:h-[27px] sm:w-[27px]"
                />
              ) : (
                <Menu
                  size={25}
                  strokeWidth={1.4}
                  className="sm:h-[27px] sm:w-[27px]"
                />
              )}
            </button>
          </div>
        </div>

        <div
          className={`absolute left-0 top-full w-full overflow-hidden border-b border-black/10 bg-white shadow-[0_15px_35px_rgba(0,0,0,0.06)] transition-all duration-500 ease-out lg:hidden ${
            mobileMenuOpen
              ? "visible max-h-[650px] opacity-100"
              : "invisible max-h-0 opacity-0"
          }`}
        >
          <div className="px-5 pb-7 pt-3 sm:px-7 md:px-9">
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="block border-b border-black/10 py-4 text-[13px] font-normal tracking-[0.12em] text-black sm:text-sm"
            >
              HOME
            </Link>

            <div className="border-b border-black/10">
              <button
                type="button"
                onClick={() => setMobileFragranceOpen(!mobileFragranceOpen)}
                aria-expanded={mobileFragranceOpen}
                className="flex w-full items-center justify-between py-4 text-left text-[13px] font-normal tracking-[0.12em] text-black sm:text-sm"
              >
                FRAGRANCES
                <ChevronDown
                  size={16}
                  strokeWidth={1.4}
                  className={`transition-transform duration-300 ${
                    mobileFragranceOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-out ${
                  mobileFragranceOpen
                    ? "max-h-[260px] pb-3 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                {[
                  ["MEN", "/men"],
                  ["WOMEN", "/women"],
                  ["UNISEX", "/unisex"],
                  ["SIGNATURE", "/signature"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={closeMobileMenu}
                    className="block py-2.5 pl-4 text-[12px] tracking-[0.12em] text-black/60 transition-colors duration-300 hover:text-black sm:text-[13px]"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>

            {[
              ["SHOP", "/shop"],
              ["ABOUT US", "/about"],
              ["CONTACT US", "/contact"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={closeMobileMenu}
                className="block border-b border-black/10 py-4 text-[13px] font-normal tracking-[0.12em] text-black last:border-b-0 sm:text-sm"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {searchOpen && (
        <div
          onClick={closeSearch}
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/40 px-4 pb-10 pt-[10vh] backdrop-blur-[3px] sm:px-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[750px] border border-black/10 bg-white px-5 pb-7 pt-7 shadow-[0_20px_70px_rgba(0,0,0,0.15)] sm:px-9 sm:pb-9 sm:pt-9"
          >
            <div className="mb-7 flex items-center justify-between">
              <div>
                <span className="text-[10px] tracking-[0.25em] text-black/45">
                  ÉLAN FRAGRANCES
                </span>
                <h2 className="mt-2 text-[25px] font-normal tracking-wide text-black sm:text-[30px]">
                  Find your fragrance
                </h2>
              </div>

              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="flex h-10 w-10 items-center justify-center border border-black/15 text-black transition-colors duration-300 hover:bg-black hover:text-white"
              >
                <X size={19} strokeWidth={1.4} />
              </button>
            </div>

            <div className="flex items-center gap-3 border-b border-black pb-3">
              <Search
                size={21}
                strokeWidth={1.4}
                className="shrink-0 text-black/60"
              />

              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by fragrance name..."
                className="w-full bg-transparent text-[15px] font-light text-black outline-none placeholder:text-black/35 sm:text-[16px]"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="shrink-0 text-[11px] tracking-wider text-black/50 transition-colors hover:text-black"
                >
                  CLEAR
                </button>
              )}
            </div>

            <div className="mt-7">
              {!searchQuery.trim() ? (
                <p className="py-8 text-center text-[13px] font-light tracking-wide text-black/45">
                  Start typing to discover your next fragrance.
                </p>
              ) : searchLoading ? (
                <p className="py-8 text-center text-[13px] font-light tracking-wide text-black/45">
                  Searching fragrances...
                </p>
              ) : searchError ? (
                <p className="py-8 text-center text-[13px] font-light text-red-600">
                  Search is unavailable. Please try again.
                </p>
              ) : searchResults.length > 0 ? (
                <>
                  <p className="mb-4 text-[10px] tracking-[0.2em] text-black/45">
                    {searchResults.length} MATCHING FRAGRANCE
                    {searchResults.length === 1 ? "" : "S"}
                  </p>

                  <div className="grid max-h-[48vh] grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2">
                    {searchResults.map((perfume) => (
                      <Link
                        key={perfume.id}
                        href={`/${perfume.category}/${perfume.id}`}
                        onClick={closeSearch}
                        className="group flex items-center gap-4 border border-black/10 p-3 transition-all duration-300 hover:border-black/40 hover:bg-[#f8f7f5]"
                      >
                        <div className="relative h-[76px] w-[65px] shrink-0 overflow-hidden bg-[#f4f1ed]">
                          <Image
                            src={perfume.images?.[0] || perfume.image}
                            alt={`${perfume.name} perfume`}
                            fill
                            sizes="65px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[17px] font-normal tracking-wide text-black">
                            {perfume.name}
                          </h3>
                          <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-black/45">
                            {perfume.category}
                          </p>
                          <p className="mt-2 text-[13px] text-black/75">
                            ${Number(perfume.price).toFixed(0)}
                          </p>
                        </div>

                        <span className="pr-1 text-[18px] text-black/40 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-black">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-10 text-center">
                  <Search
                    size={25}
                    strokeWidth={1.2}
                    className="mx-auto mb-4 text-black/25"
                  />
                  <p className="text-[16px] text-black">
                    No fragrances found
                  </p>
                  <p className="mt-2 text-[12px] font-light text-black/45">
                    Try searching with another fragrance name.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}