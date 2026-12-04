"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Package,
  Pencil,
  Trash2,
  X,
  Star,
  ImagePlus,
  AlertCircle,
  Search,
  RefreshCw,
  Plus,
} from "lucide-react";
import DashboardLayout from "../DashboardLayout";

const categories = [
  { value: "all", label: "All Products" },
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "unisex", label: "Unisex" },
];

const emptyForm = {
  id: "",
  name: "",
  category: "unisex",
  signature: false,
  popularity: 0,
  description: "",
  shortDescription: "",
  longDescription: "",
  price: "",
  images: "",
  notes: "",
};

function formatMoney(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;
}

function parseJsonField(value, fieldName) {
  if (!value.trim()) return undefined;

  try {
    return JSON.parse(value);
  } catch {
    throw new Error(`${fieldName} must contain valid JSON.`);
  }
}

function ProductModal({ product, onClose, onSave, saving, error }) {
  const [form, setForm] = useState(() => {
    if (!product) return { ...emptyForm };

    return {
      id: product.id || "",
      name: product.name || "",
      category: product.category || "unisex",
      signature: Boolean(product.signature),
      popularity: product.popularity ?? 0,
      description: product.description || "",
      shortDescription: product.shortDescription || "",
      longDescription: product.longDescription || "",
      price: String(product.price ?? ""),
      images: (product.images || []).join("\n"),
      notes: product.notes ? JSON.stringify(product.notes, null, 2) : "",
    };
  });

  const [formError, setFormError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  }

  async function handleImageUpload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setFormError("Only JPG, PNG, WebP, and AVIF images are allowed.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFormError(`${file.name} is larger than 5 MB.`);
        return;
      }
    }

    setUploading(true);
    setFormError("");

    try {
      for (const file of files) {
        const data = new FormData();
        data.append("file", file);

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: data,
        });

        const result = await response.json();

        if (!response.ok || !result.success || !result.image?.url) {
          throw new Error(result.error || "Unable to upload image.");
        }

        setForm((current) => {
          const existingImages = current.images
            .split("\n")
            .map((image) => image.trim())
            .filter(Boolean);

          return {
            ...current,
            images: [...existingImages, result.image.url].join("\n"),
          };
        });
      }
    } catch (err) {
      setFormError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function removeImage(imageIndex) {
    const images = form.images
      .split("\n")
      .map((image) => image.trim())
      .filter(Boolean);

    images.splice(imageIndex, 1);
    updateField("images", images.join("\n"));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (uploading) {
      setFormError("Please wait for image uploads to finish.");
      return;
    }

    setFormError("");

    try {
      const price = Number(form.price);
      const popularity = Number(form.popularity);

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Please enter a valid price.");
      }

      if (!Number.isFinite(popularity) || popularity < 0) {
        throw new Error("Popularity must be a valid non-negative number.");
      }

      const images = form.images
        .split("\n")
        .map((image) => image.trim())
        .filter(Boolean);

      const payload = {
        id: form.id.trim(),
        name: form.name.trim(),
        category: form.category,
        signature: form.signature,
        popularity,
        description: form.description.trim(),
        shortDescription: form.shortDescription.trim(),
        longDescription: form.longDescription.trim(),
        price,
        images,
        notes: parseJsonField(form.notes, "Fragrance Notes"),
      };

      if (
        !payload.id ||
        !payload.name ||
        !payload.description ||
        !payload.shortDescription ||
        !payload.longDescription ||
        !payload.category
      ) {
        throw new Error("Please complete all required fields.");
      }

      onSave(payload);
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close product form"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#F5F9FC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3EBF0] bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
              Product Management
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#293943]">
              {product ? "Edit Product" : "Add New Product"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#71838F] transition hover:bg-[#EAF1F5]"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7"
        >
          {(formError || error) && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {formError || error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-[#354752]">
                Product ID *
              </label>
              <input
                required
                disabled={Boolean(product)}
                value={form.id}
                onChange={(event) => updateField("id", event.target.value)}
                placeholder="e.g. elan-001"
                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA] disabled:bg-[#EAF1F5] disabled:text-[#8295A1]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#354752]">
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="Product name"
                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#354752]">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#354752]">
                Price (PKR) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#354752]">
                Popularity
              </label>
              <input
                type="number"
                min="0"
                value={form.popularity}
                onChange={(event) => updateField("popularity", event.target.value)}
                className="w-full rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-[#E3EBF0] bg-white px-4 py-3">
              <input
                id="signature"
                type="checkbox"
                checked={form.signature}
                onChange={(event) => updateField("signature", event.target.checked)}
                className="h-4 w-4 accent-[#6F91AA]"
              />
              <label htmlFor="signature" className="text-sm font-medium text-[#354752]">
                Signature Product
              </label>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#354752]">
              Description (Product Card) *
            </label>
            <textarea
              required
              rows={2}
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Description displayed on the product card..."
              className="w-full resize-y rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#354752]">
              Short Description (Individual Product Page) *
            </label>
            <textarea
              required
              rows={3}
              value={form.shortDescription}
              onChange={(event) => updateField("shortDescription", event.target.value)}
              placeholder="Displayed beside the product image..."
              className="w-full resize-y rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#354752]">
              Scent (Long Description) *
            </label>
            <textarea
              required
              rows={5}
              value={form.longDescription}
              onChange={(event) => updateField("longDescription", event.target.value)}
              placeholder="Detailed fragrance description displayed on the individual product page..."
              className="w-full resize-y rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
            />
          </div>

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-[#354752]">
                <ImagePlus size={15} />
                Product Images
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#6F91AA] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#587B95] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ImagePlus size={14} />
                {uploading ? "Uploading..." : "Upload Images"}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </div>

            <textarea
              rows={3}
              value={form.images}
              onChange={(event) => updateField("images", event.target.value)}
              placeholder={"/Products/product-image.png\nhttps://example.com/product-image.jpg"}
              className="w-full resize-y rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 text-sm text-[#293943] outline-none focus:border-[#6F91AA]"
            />

            <p className="mt-1.5 text-[11px] text-[#8295A1]">
              Upload images from your computer or enter existing image paths, one per line. JPG, PNG, WebP, and AVIF up to 5 MB each.
            </p>

            {uploading && (
              <p className="mt-2 text-xs font-medium text-[#6F91AA]">
                Uploading your images to Cloudinary...
              </p>
            )}

            {form.images.trim() && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.images
                  .split("\n")
                  .map((image) => image.trim())
                  .filter(Boolean)
                  .map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#E3EBF0] bg-white"
                    >
                      <img
                        src={image}
                        alt={`Product image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-2 top-2 rounded-full bg-white/90 p-2 text-red-600 shadow transition hover:bg-white"
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#354752]">
              Fragrance Notes (JSON)
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              placeholder={'{"top":["Citrus"],"middle":["Rose"],"base":["Musk"]}'}
              className="w-full resize-y rounded-xl border border-[#E3EBF0] bg-white px-4 py-3 font-mono text-xs text-[#293943] outline-none focus:border-[#6F91AA]"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#E3EBF0] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E3EBF0] bg-white px-5 py-3 text-sm font-medium text-[#354752] transition hover:bg-[#EAF1F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-xl bg-[#6F91AA] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#587B95] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading
                ? "Uploading Images..."
                : saving
                  ? "Saving..."
                  : product
                    ? "Save Changes"
                    : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProductCard({ product, onEdit, onDelete }) {
  const [imageError, setImageError] = useState(false);
  const image = product.images?.[0];

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E3EBF0] bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#293943]/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAF1F5]">
        {image && !imageError ? (
          <img
            src={image}
            alt={product.name}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#8295A1]">
            <Package size={35} strokeWidth={1.2} />
            <span className="text-xs">No image available</span>
          </div>
        )}

        {product.signature && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold text-[#587B95] shadow-sm backdrop-blur">
            <Star size={11} fill="currentColor" />
            Signature
          </span>
        )}

        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-medium capitalize text-[#354752] shadow-sm backdrop-blur">
          {product.category}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#8295A1]">
              {product.id}
            </p>
            <h3 className="mt-1 truncate text-base font-semibold text-[#293943]">
              {product.name}
            </h3>
          </div>
          <p className="shrink-0 text-sm font-semibold text-[#354752]">
            {formatMoney(product.price)}
          </p>
        </div>

        <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-relaxed text-[#8295A1]">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#E3EBF0] pt-3">
          <span className="text-[11px] text-[#8295A1]">
            Popularity: {product.popularity || 0}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(product)}
              aria-label={`Edit ${product.name}`}
              className="rounded-lg border border-[#E3EBF0] p-2 text-[#6F91AA] transition hover:bg-[#EAF1F5]"
            >
              <Pencil size={15} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Delete ${product.name}`}
              className="rounded-lg border border-[#E3EBF0] p-2 text-[#A46E62] transition hover:bg-[#FBF0ED]"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProductsDashboard({ admin }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchProducts = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

    try {
      const response = await fetch("/api/admin/products", {
        method: "GET",
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        window.location.href = "/account";
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch products.");
      }

      setProducts(result.products || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;

      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.id?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  async function saveProduct(payload) {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/products", {
        method: editingProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save product.");
      }

      setNotice(result.message || "Product saved successfully.");
      setModalOpen(false);
      setEditingProduct(null);
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete product.");
      }

      setNotice(result.message || "Product deleted successfully.");
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Unable to delete product.");
    }
  }

  function openAddModal() {
    setEditingProduct(null);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setError("");
    setNotice("");
    setModalOpen(true);
  }

  return (
    <DashboardLayout
      admin={admin}
      title="Products"
      activePage="products"
      onRefresh={() => fetchProducts(true)}
      refreshing={refreshing}
    >
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8295A1]">
              Élan Administration
            </p>
            <h2 className="mt-1 font-serif text-2xl text-[#293943] sm:text-3xl">
              Product Collection
            </h2>
            <p className="mt-1.5 text-xs text-[#8295A1] sm:text-sm">
              Manage your fragrance collection and product details.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6F91AA] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#587B95]"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>

        {error && !modalOpen && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#D5E1E9] bg-[#EAF1F5] px-4 py-3 text-sm text-[#354752]">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#E3EBF0] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#71838F] sm:text-sm">
                Total Products
              </p>
              <Package size={18} className="text-[#6F91AA]" />
            </div>
            <p className="mt-4 text-2xl font-semibold text-[#293943]">
              {products.length}
            </p>
          </div>

          {categories.slice(1).map((item) => (
            <div
              key={item.value}
              className="rounded-2xl border border-[#E3EBF0] bg-white p-4 shadow-sm sm:p-5"
            >
              <p className="text-xs text-[#71838F] sm:text-sm">
                {item.label}
              </p>
              <p className="mt-4 text-2xl font-semibold capitalize text-[#293943]">
                {products.filter((product) => product.category === item.value).length}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-5 rounded-2xl border border-[#E3EBF0] bg-white shadow-sm">
          <div className="flex flex-col gap-5 border-b border-[#E3EBF0] p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-semibold text-[#293943] sm:text-lg">
                  All Products
                </h3>
                <p className="mt-1 text-xs text-[#8295A1]">
                  {filteredProducts.length} products displayed
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8295A1]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-[#E3EBF0] bg-[#F7FAFC] py-2.5 pl-10 pr-4 text-sm text-[#293943] outline-none transition placeholder:text-[#9AAAB4] focus:border-[#6F91AA]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    category === item.value
                      ? "bg-[#6F91AA] text-white"
                      : "border border-[#E3EBF0] bg-white text-[#71838F] hover:bg-[#EAF1F5]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center gap-3 text-sm text-[#8295A1]">
              <RefreshCw size={17} className="animate-spin" />
              Loading products...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF1F5] text-[#6F91AA]">
                <Package size={25} />
              </div>
              <h3 className="font-semibold text-[#354752]">
                {search || category !== "all" ? "No products found" : "No products yet"}
              </h3>
              <p className="mt-2 max-w-sm text-sm text-[#8295A1]">
                {search || category !== "all"
                  ? "Try changing your search or category filter."
                  : "Add your first product to start building your collection."}
              </p>
              {!search && category === "all" && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6F91AA] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#587B95]"
                >
                  <Plus size={16} />
                  Add First Product
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 xl:grid-cols-3 2xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={openEditModal}
                  onDelete={deleteProduct}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <ProductModal
          key={editingProduct?.id || "new-product"}
          product={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
            setError("");
          }}
          onSave={saveProduct}
          saving={saving}
          error={error}
        />
      )}
    </DashboardLayout>
  );
}