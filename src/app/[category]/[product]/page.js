"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import ProductCard from "../../Components/ProductCard/ProductCard";
import { useCart } from "../../Components/Cart/CartContext";

export default function ProductPage({ params }) {
  const { category, product } = use(params);

  const [perfume, setPerfume] = useState(null);
  const [relatedPerfumes, setRelatedPerfumes] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPerfume() {
      setLoading(true);
      setError(false);
      setPerfume(null);
      setRelatedPerfumes([]);
      setSelectedImage(0);
      setQuantity(1);

      const productUrl = `/api/products/${encodeURIComponent(product)}`;

      try {
        console.log("Product URL:", productUrl);
        console.log("Category:", category);
        console.log("Product ID:", product);

        const response = await fetch(productUrl, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          console.error("Product API response:", {
            status: response.status,
            url: productUrl,
            error: errorData,
          });

          throw new Error(errorData.error || "Product not found.");
        }

        const data = await response.json();
        const selectedPerfume = data.product;

        if (!selectedPerfume) {
          throw new Error("Product not found.");
        }

        if (
          selectedPerfume.category?.toLowerCase() !==
          category.toLowerCase()
        ) {
          throw new Error("Product category does not match.");
        }

        setPerfume(selectedPerfume);

        try {
          const relatedResponse = await fetch(
            `/api/products?category=${encodeURIComponent(category)}`,
            {
              signal: controller.signal,
              cache: "no-store",
            }
          );

          if (relatedResponse.ok) {
            const relatedData = await relatedResponse.json();

            setRelatedPerfumes(
              (relatedData.products || [])
                .filter((item) => item.id !== selectedPerfume.id)
                .slice(0, 4)
            );
          }
        } catch (relatedError) {
          if (relatedError.name !== "AbortError") {
            console.error("Related products error:", relatedError);
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(true);
          console.error("Product details error:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPerfume();

    return () => controller.abort();
  }, [category, product]);

  function handleAddToCart() {
    addToCart(perfume, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm font-light tracking-wide text-black/50">
          Loading fragrance...
        </p>
      </main>
    );
  }

  if (error || !perfume) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <h1 className="font-serif text-4xl font-light text-black">
          Fragrance not found
        </h1>
      </main>
    );
  }

  const images = perfume.images || [];

  return (
    <main className="bg-white">
      <section className="px-5 pb-20 pt-10 sm:px-6 md:px-12 md:pb-28 md:pt-16 lg:px-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:gap-4 lg:grid-cols-[1fr_0.9fr] lg:gap-12 xl:grid-cols-[1.1fr_0.9fr] xl:gap-20">
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4 md:justify-center lg:justify-start lg:gap-4 xl:gap-5">
            <div className="order-2 flex w-full justify-center gap-2 overflow-x-auto pb-1 sm:order-1 sm:w-20 sm:shrink-0 sm:flex-col sm:justify-start sm:gap-3 sm:overflow-visible md:w-20 md:gap-3 lg:w-20 lg:gap-3 xl:gap-4">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View ${perfume.name} image ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden transition-all duration-300 ${
                    selectedImage === index
                      ? "border border-black"
                      : "border border-black/10 hover:border-black/40"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${perfume.name} view ${index + 1}`}
                    fill
                    sizes="80px"
                    className="object-contain p-2"
                  />
                </button>
              ))}
            </div>

            <div className="order-1 relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden sm:order-2 sm:mx-0 sm:max-w-[480px] md:max-w-[420px] lg:mx-0 lg:h-[360px] lg:max-w-[400px] lg:aspect-auto xl:h-auto xl:max-w-[520px] xl:aspect-[4/5.1]">
              {images[selectedImage] && (
                <Image
                  src={images[selectedImage]}
                  alt={`${perfume.name} by Élan`}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 55vw, (max-width: 1024px) 42vw, (max-width: 1280px) 38vw, 520px"
                  className="object-contain p-2 sm:p-5 md:-translate-y-24 lg:p-4 lg:translate-y-0 xl:p-8 xl:-translate-y-30"
                />
              )}
            </div>
          </div>

          <div className="flex items-center md:-mt-20 lg:mt-0">
            <div className="mx-auto w-full max-w-xl lg:mx-0 lg:ml-auto">
              <p className="text-xs font-medium uppercase tracking-[0.4em] text-black/45">
                Élan · {perfume.category}
              </p>

              <h1 className="mt-4 font-serif text-5xl font-light tracking-[0.08em] text-black md:text-6xl">
                {perfume.name}
              </h1>

              <p className="mt-6 text-base font-light leading-8 tracking-wide text-black/60 md:text-lg">
                {perfume.shortDescription ||
                  perfume.description?.split(" | ")[0]}
              </p>

              <div className="mt-8 flex items-center justify-between gap-4">
                <p className="font-serif text-3xl font-light tracking-wide text-black md:text-4xl">
                  Rs. {Number(perfume.price).toLocaleString("en-PK")}
                </p>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center border border-black/20 text-lg font-light transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    −
                  </button>

                  <span
                    aria-live="polite"
                    className="w-5 text-center text-sm font-light"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) => Math.min(99, current + 1))
                    }
                    disabled={quantity >= 99}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center border border-black/20 text-lg font-light transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mt-9 border-t border-black/10">
                <div className="flex items-center justify-between border-b border-black/10 py-5">
                  <span className="text-sm font-light tracking-wide text-black">
                    Fragrance
                  </span>

                  <span className="text-sm font-light tracking-wide text-black/55">
                    Eau de Parfum
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-black/10 py-5">
                  <span className="text-sm font-light tracking-wide text-black">
                    Size
                  </span>

                  <span className="text-sm font-light tracking-wide text-black/55">
                    50 ml
                  </span>
                </div>

                <div className="flex items-center justify-between py-5">
                  <span className="text-sm font-light tracking-wide text-black">
                    Collection
                  </span>

                  <span className="text-sm font-light capitalize tracking-wide text-black/55">
                    {perfume.category}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className={`mt-7 w-full px-8 py-4 text-xs font-medium uppercase tracking-[0.3em] transition-all duration-300 ${
                  added
                    ? "bg-white text-black ring-1 ring-black"
                    : "bg-black text-white hover:bg-black/85"
                }`}
              >
                {added ? "Added to Bag ✓" : "Add to Cart"}
              </button>

              <p
                aria-live="polite"
                className={`mt-3 text-center text-xs tracking-wide text-black/60 transition-opacity duration-300 ${
                  added ? "opacity-100" : "opacity-0"
                }`}
              >
                {added
                  ? `${quantity} ${quantity === 1 ? "bottle" : "bottles"} of ${perfume.name} added to your bag.`
                  : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-black/10 bg-[#f4f3ef] px-6 py-20 md:px-12 md:py-24 lg:px-20">
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-xs font-medium uppercase tracking-[0.4em] text-black/45">
            The Scent
          </p>

          <h2 className="mt-4 text-center font-serif text-4xl font-light tracking-wide text-black md:text-5xl">
            A Presence That Lingers
          </h2>

          <div className="mx-auto mt-10 max-w-3xl text-center text-base font-light leading-8 tracking-wide text-black/60 md:text-lg md:leading-9">
            <p>{perfume.longDescription || perfume.scent || ""}</p>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 md:px-12 md:py-24 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.4em] text-black/45">
              The Composition
            </p>

            <h2 className="mt-4 font-serif text-4xl font-light tracking-wide text-black md:text-5xl">
              Fragrance Notes
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 border-t border-black/10 md:grid-cols-3">
            <div className="border-b border-black/10 px-6 py-10 text-center md:border-b-0 md:border-r">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-black/45">
                Top Notes
              </p>

              <h3 className="mt-5 font-serif text-2xl font-light tracking-wide text-black">
                {Array.isArray(perfume.notes?.top)
                  ? perfume.notes.top.join(", ")
                  : perfume.notes?.top || " "}
              </h3>

              <p className="mt-3 text-sm font-light leading-7 tracking-wide text-black/55">
                The first impression of the fragrance, introducing its
                character and atmosphere.
              </p>
            </div>

            <div className="border-b border-black/10 px-6 py-10 text-center md:border-b-0 md:border-r">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-black/45">
                Heart Notes
              </p>

              <h3 className="mt-5 font-serif text-2xl font-light tracking-wide text-black">
                {Array.isArray(perfume.notes?.heart)
                  ? perfume.notes.heart.join(", ")
                  : perfume.notes?.heart || " "}
              </h3>

              <p className="mt-3 text-sm font-light leading-7 tracking-wide text-black/55">
                The defining character that emerges as the fragrance
                develops on the skin.
              </p>
            </div>

            <div className="px-6 py-10 text-center">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-black/45">
                Base Notes
              </p>

              <h3 className="mt-5 font-serif text-2xl font-light tracking-wide text-black">
                {Array.isArray(perfume.notes?.base)
                  ? perfume.notes.base.join(", ")
                  : perfume.notes?.base || " "}
              </h3>

              <p className="mt-3 text-sm font-light leading-7 tracking-wide text-black/55">
                The lasting accords that remain as the fragrance settles.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f4f3ef] px-6 py-20 md:px-12 md:py-24 lg:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.4em] text-black/45">
                Continue Exploring
              </p>

              <h2 className="mt-4 font-serif text-4xl font-light tracking-wide text-black md:text-5xl">
                You May Also Like
              </h2>
            </div>

            <a
              href={`/${perfume.category}`}
              className="group hidden items-center gap-4 border-b border-black/25 pb-2.5 text-[10px] font-medium uppercase tracking-[0.3em] text-black transition-all duration-500 hover:border-black md:inline-flex"
            >
              Explore {perfume.category}

              <span className="transition-transform duration-500 group-hover:translate-x-2">
                →
              </span>
            </a>
          </div>

          <div className="mt-10">
            <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPerfumes.map((relatedPerfume) => (
                <ProductCard
                  key={relatedPerfume.id}
                  perfume={relatedPerfume}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}