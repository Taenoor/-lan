"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";

export default function CartPanel() {
  const router = useRouter();

  const {
    items,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  function handleCheckout() {
    if (!items.length || isCheckingOut) return;

    setIsCheckingOut(true);
    closeCart();
    router.push("/checkout");
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close shopping bag"
        tabIndex={isCartOpen ? 0 : -1}
        onClick={closeCart}
        className={`fixed inset-0 z-[90] bg-black/40 transition-opacity duration-300 ${
          isCartOpen
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      />

      <aside
        aria-label="Shopping bag"
        aria-hidden={!isCartOpen}
        className={`fixed right-0 top-0 z-[100] flex h-dvh w-[90vw] max-w-none flex-col bg-white shadow-2xl transition-transform duration-500 ease-in-out md:w-[35vw] ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between border-b border-black/10 px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-black/45">
              Élan Fragrances
            </p>
            <h2 className="mt-1 font-serif text-2xl font-light">
              Your Bag ({cartCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center text-2xl text-black/60 transition hover:text-black"
          >
            ×
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {!items.length ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl font-light">
                Your bag is waiting
              </p>
              <p className="mt-3 max-w-xs text-sm leading-6 text-black/55">
                Discover a fragrance that feels like you.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-7 border-b border-black pb-2 text-xs uppercase tracking-[0.2em]"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-4 border-b border-black/10 pb-6"
                >
                  <div className="relative h-28 w-24 shrink-0 bg-[#f4f3ef]">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-contain p-2"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg">{item.name}</h3>
                        <p className="mt-1 text-xs capitalize text-black/50">
                          {item.category}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm">
                        {(
                          Number(String(item.price).replace(/[$,\s]/g, "")) *
                          item.quantity
                        ).toLocaleString("en-PK", {
                          style: "currency",
                          currency: "PKR",
                        })}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-black/15">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="h-8 w-8 disabled:opacity-30"
                        >
                          −
                        </button>

                        <span className="w-8 text-center text-xs">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          disabled={item.quantity >= 99}
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="h-8 w-8 disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-[10px] uppercase tracking-[0.15em] text-black/50 underline underline-offset-4 hover:text-black"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-t border-black/10 bg-white px-5 py-5 sm:px-7">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-black/55">
                Subtotal
              </span>
              <span className="font-serif text-2xl font-light">
                {cartSubtotal.toLocaleString("en-PK", {
                  style: "currency",
                  currency: "PKR",
                })}
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-black/45">
              Shipping and any applicable taxes are calculated separately.
            </p>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="mt-5 w-full bg-black px-6 py-4 text-xs uppercase tracking-[0.25em] text-white transition hover:bg-black/80 disabled:opacity-60"
            >
              {isCheckingOut ? "Preparing Checkout..." : "Proceed to Checkout"}
            </button>

            <button
              type="button"
              onClick={closeCart}
              className="mt-4 w-full py-2 text-xs uppercase tracking-[0.2em] text-black/60 hover:text-black"
            >
              Continue Shopping
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}