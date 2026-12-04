"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ArrowRight,
  Package,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "../Components/Cart/CartContext";

export default function SuccessPage() {
  const { clearCart } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      const searchParams = new URLSearchParams(
        window.location.search
      );

      const sessionId = searchParams.get("session_id");
      const orderNumber = searchParams.get("order_number");

      if (!sessionId && !orderNumber) {
        setError("No order information was found.");
        setLoading(false);
        return;
      }

      try {
        const endpoint = sessionId
          ? `/api/checkout-session/Verify?session_id=${encodeURIComponent(sessionId)}`
          : `/api/orders/confirm?order_number=${encodeURIComponent(orderNumber)}`;

        const response = await fetch(endpoint, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to confirm your order."
          );
        }

        if (
          (sessionId && (!data.paid || !data.order)) ||
          (orderNumber && (!data.success || !data.order))
        ) {
          throw new Error("Your order could not be confirmed.");
        }

        if (!active) return;

        setOrder(data.order);
        clearCart();
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [clearCart]);

  const formatPrice = (amount) =>
    Number(amount).toLocaleString("en-PK", {
      style: "currency",
      currency: order?.currency || "PKR",
    });

  const isPaid = order?.paymentStatus === "paid";

  if (loading) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#F8F7F4] px-5 text-[#25231F]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border border-black/15 border-t-black" />
          <p className="mt-6 text-xs uppercase tracking-[0.25em]">
            Confirming Your Order
          </p>
          <p className="mt-3 text-sm text-black/50">
            Please wait while we retrieve your order details.
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#F8F7F4] px-5 py-20 text-[#25231F]">
        <div className="w-full max-w-lg text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-black/45">
            ÉLAN · ORDER VERIFICATION
          </p>

          <h1 className="mt-8 font-serif text-4xl">
            We couldn't confirm your order.
          </h1>

          <p className="mt-5 text-sm leading-7 text-black/55">
            {error || "Please try again later."}
          </p>

          <Link
            href="/shop"
            className="mt-9 inline-flex items-center gap-3 bg-[#25231F] px-7 py-4 text-xs uppercase tracking-[0.15em] text-white"
          >
            Return to Shop
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F4] px-5 py-20 text-[#25231F]">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#68764B]/30 bg-[#68764B]/10 text-[#68764B]">
            <Check size={30} strokeWidth={1.5} />
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-black/45">
            ÉLAN · YOUR FRAGRANCE JOURNEY
          </p>

          <h1 className="mt-5 font-serif text-4xl font-light sm:text-5xl">
            Thank you for your order.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-black/55">
            {isPaid
              ? "Your payment has been received and your fragrance selection is confirmed."
              : "Your order has been received. Payment will be collected when your fragrance arrives."}
          </p>
        </div>

        <div className="mt-14 border border-black/10 bg-white p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-black/45">
                Order Number
              </p>
              <p className="mt-2 break-all text-sm font-medium">
                {order.orderNumber}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#68764B]">
              <Check size={15} />
              Order Confirmed
            </div>
          </div>

          <div className="grid gap-5 border-b border-black/10 py-6 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-black/45">
                Customer
              </p>
              <p className="mt-2 text-sm">{order.customerName}</p>
              <p className="mt-1 text-sm text-black/50">
                {order.email}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-black/45">
                Payment Method
              </p>
              <p className="mt-2 text-sm capitalize">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : "Stripe"}
              </p>
              <p className="mt-1 text-sm text-black/50">
                Payment: {isPaid ? "Paid" : "Pending"}
              </p>
              <p className="mt-1 text-sm text-black/50 capitalize">
                Order: {order.orderStatus}
              </p>
            </div>
          </div>

          <div className="py-6">
            <div className="mb-5 flex items-center gap-3">
              <Package size={17} strokeWidth={1.5} />
              <h2 className="text-xs uppercase tracking-[0.2em]">
                Order Summary
              </h2>
            </div>

            <div className="space-y-5">
              {order.items.map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-serif text-lg">{item.name}</p>
                    <p className="mt-1 text-xs text-black/45">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm">
                    {formatPrice(item.total)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-black/10 pt-6">
            <span className="text-xs uppercase tracking-[0.2em] text-black/50">
              {isPaid ? "Total Paid" : "Total Due"}
            </span>

            <span className="font-serif text-2xl">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>

        <div className="mt-9 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-3 bg-[#25231F] px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-black"
          >
            Continue Exploring
            <ShoppingBag size={15} />
          </Link>
        </div>
      </div>
    </main>
  );
}