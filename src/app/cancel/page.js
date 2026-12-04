"use client";

import Link from "next/link";
import { ArrowLeft, ShoppingBag, CreditCard } from "lucide-react";
import { useCart } from "../Components/Cart/CartContext";

export default function CancelPage() {
  const { openCart, cartCount } = useCart();

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F7F4] px-5 py-20 text-[#25231F]">
      <div className="w-full max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-black/50">
          ÉLAN · YOUR FRAGRANCE JOURNEY
        </p>

        <div className="mx-auto mt-10 flex h-16 w-16 items-center justify-center rounded-full border border-black/15">
          <ShoppingBag size={27} strokeWidth={1.2} />
        </div>

        <h1 className="mt-7 font-serif text-4xl sm:text-5xl">
          Still considering?
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-black/60">
          Your payment wasn't completed, but your selections are still
          waiting in your bag. You can try again or choose another
          payment method.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/checkout"
            className="inline-flex items-center justify-center gap-3 bg-[#25231F] px-7 py-4 text-xs tracking-[0.15em] text-white transition hover:bg-black"
          >
            RETURN TO CHECKOUT
            <CreditCard size={15} />
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex items-center justify-center gap-3 border border-black/20 px-7 py-4 text-xs tracking-[0.15em] transition hover:border-black"
          >
            RETURN TO BAG ({cartCount})
            <ShoppingBag size={15} />
          </button>
        </div>

        <Link
          href="/shop"
          className="mt-7 inline-flex items-center gap-2 text-xs tracking-[0.15em] text-black/50 transition hover:text-black"
        >
          <ArrowLeft size={14} />
          KEEP EXPLORING
        </Link>
      </div>
    </main>
  );
}