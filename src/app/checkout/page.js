"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CreditCard, Truck, Lock } from "lucide-react";
import { useCart } from "../Components/Cart/CartContext";

export default function CheckoutPage() {
  const { items, cartSubtotal, isLoaded } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [shippingAddress, setShippingAddress] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "Pakistan",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateCustomer(event) {
    const { name, value } = event.target;

    setCustomer((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function updateAddress(event) {
    const { name, value } = event.target;

    setShippingAddress((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!items.length || loading) return;

    setLoading(true);
    setError("");

    try {
      const endpoint =
        paymentMethod === "stripe"
          ? "/api/checkout-session"
          : "/api/orders/cod";

      const payload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      };

      if (paymentMethod === "cod") {
        payload.customer = customer;
        payload.shippingAddress = shippingAddress;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to process your order."
        );
      }

      if (paymentMethod === "stripe") {
        if (!data.url) {
          throw new Error("Unable to open secure payment checkout.");
        }

        window.location.assign(data.url);
        return;
      }

      if (!data.success || !data.order?.orderNumber) {
        throw new Error("Your order could not be confirmed.");
      }

      window.location.assign(
        `/success?order_number=${encodeURIComponent(
          data.order.orderNumber
        )}`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  }

  if (!isLoaded) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F7F4]">
        <p className="text-xs uppercase tracking-[0.25em] text-black/50">
          Preparing Checkout
        </p>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8F7F4] px-5 text-[#25231F]">
        <div className="text-center">
          <h1 className="font-serif text-4xl">
            Your bag is empty.
          </h1>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-3 bg-[#25231F] px-7 py-4 text-xs uppercase tracking-[0.15em] text-white"
          >
            Explore the Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F4] px-5 py-14 text-[#25231F] sm:py-20">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-black/50 transition hover:text-black"
        >
          <ArrowLeft size={15} />
          Continue Shopping
        </Link>

        <div className="mt-10">
          <p className="text-xs uppercase tracking-[0.3em] text-black/45">
            ÉLAN · YOUR FRAGRANCE JOURNEY
          </p>

          <h1 className="mt-4 font-serif text-4xl font-light sm:text-5xl">
            Checkout
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_0.8fr]"
        >
          <div className="space-y-10">
            <section>
              <h2 className="font-serif text-2xl">
                Delivery Information
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Enter your details for order delivery.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Full Name
                  </label>
                  <input
                    required
                    name="name"
                    value={customer.name}
                    onChange={updateCustomer}
                    autoComplete="name"
                    placeholder="Your full name"
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={customer.email}
                    onChange={updateCustomer}
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={updateCustomer}
                    autoComplete="tel"
                    placeholder="+92..."
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Street Address
                  </label>
                  <input
                    required
                    name="address"
                    value={shippingAddress.address}
                    onChange={updateAddress}
                    autoComplete="street-address"
                    placeholder="House number, street and area"
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    City
                  </label>
                  <input
                    required
                    name="city"
                    value={shippingAddress.city}
                    onChange={updateAddress}
                    autoComplete="address-level2"
                    placeholder="Your city"
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Postal Code
                  </label>
                  <input
                    name="postalCode"
                    value={shippingAddress.postalCode}
                    onChange={updateAddress}
                    autoComplete="postal-code"
                    placeholder="Optional"
                    className="w-full border border-black/15 bg-white px-4 py-4 text-sm outline-none transition focus:border-black"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs uppercase tracking-[0.12em] text-black/55">
                    Country
                  </label>
                  <input
                    value="Pakistan"
                    readOnly
                    className="w-full border border-black/15 bg-[#F1F0EB] px-4 py-4 text-sm text-black/60 outline-none"
                  />
                </div>
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl">
                Payment Method
              </h2>

              <p className="mt-2 text-sm text-black/50">
                Choose how you would like to pay.
              </p>

              <div className="mt-7 space-y-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={`flex w-full items-center gap-4 border p-5 text-left transition ${
                    paymentMethod === "stripe"
                      ? "border-[#68764B] bg-[#68764B]/5"
                      : "border-black/15 bg-white hover:border-black/40"
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-white">
                    <CreditCard size={21} strokeWidth={1.4} />
                  </span>

                  <span className="flex-1">
                    <span className="block text-sm font-medium">
                      Pay Online
                    </span>
                    <span className="mt-1 block text-xs text-black/50">
                      Secure payment through Stripe
                    </span>
                  </span>

                  <span
                    className={`h-4 w-4 rounded-full border ${
                      paymentMethod === "stripe"
                        ? "border-[#68764B] bg-[#68764B] ring-2 ring-[#68764B]/20"
                        : "border-black/30"
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex w-full items-center gap-4 border p-5 text-left transition ${
                    paymentMethod === "cod"
                      ? "border-[#68764B] bg-[#68764B]/5"
                      : "border-black/15 bg-white hover:border-black/40"
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-white">
                    <Truck size={21} strokeWidth={1.4} />
                  </span>

                  <span className="flex-1">
                    <span className="block text-sm font-medium">
                      Cash on Delivery
                    </span>
                    <span className="mt-1 block text-xs text-black/50">
                      Pay when your order arrives
                    </span>
                  </span>

                  <span
                    className={`h-4 w-4 rounded-full border ${
                      paymentMethod === "cod"
                        ? "border-[#68764B] bg-[#68764B] ring-2 ring-[#68764B]/20"
                        : "border-black/30"
                    }`}
                  />
                </button>
              </div>
            </section>
          </div>

          <aside className="h-fit border border-black/10 bg-white p-6 sm:p-8">
            <h2 className="font-serif text-2xl">
              Your Order
            </h2>

            <div className="mt-7 space-y-5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 border-b border-black/10 pb-5"
                >
                  <div>
                    <p className="font-serif text-lg">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-black/45">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm">
                    {(
                      Number(
                        String(item.price).replace(/[$,\s]/g, "")
                      ) * item.quantity
                    ).toLocaleString("en-PK", {
                      style: "currency",
                      currency: "PKR",
                    })}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.15em] text-black/50">
                Subtotal
              </span>

              <span className="font-serif text-2xl">
                {cartSubtotal.toLocaleString("en-PK", {
                  style: "currency",
                  currency: "PKR",
                })}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-black/45">
              Shipping and applicable taxes are not included.
            </p>

            {error && (
              <p
                role="alert"
                className="mt-5 text-sm leading-6 text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-8 flex w-full items-center justify-center gap-3 bg-[#25231F] px-6 py-5 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : paymentMethod === "stripe"
                  ? "Continue to Payment"
                  : "Place Order"}
              <ArrowLeft
                size={15}
                className="rotate-180"
              />
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.12em] text-black/40">
              <Lock size={12} />
              Secure Checkout
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}