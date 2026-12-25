"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "../api/errors";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const { addItem, loading: cartLoading } = useCart();
  const router = useRouter();
  const productUrl = `/products/${product._id}`;
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const hasVariants = variants.length > 0;
  const hasAvailableVariant = variants.some(
    (variant) => variant.isActive !== false && variant.stock > 0
  );
  const isUnavailable = hasVariants
    ? !hasAvailableVariant
    : typeof product.stock === "number" && product.stock < 1;
  const image = product.images?.[0] || product.image;
  const description = product.description || product.category;

  async function handleAdd() {
    if (hasVariants) {
      router.push(productUrl);
      return;
    }

    if (isUnavailable || adding) return;

    setAdding(true);
    setAdded(false);
    setNotice("");
    try {
      await addItem({ productId: product._id });
      setAdded(true);
      setNotice("Added to your bag.");
    } catch (error) {
      setNotice(getErrorMessage(error));
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex h-full flex-col bg-light-surface">
      <Link href={productUrl} className="mb-4 flex flex-col">
        <div className="mb-4 aspect-[3/4] overflow-hidden bg-light-surface-container-low">
          {image ? (
            <img
              src={image}
              alt={`${product.name} product view`}
              className="h-full w-full object-cover object-center transition-transform duration-350 group-hover:scale-[1.03]"
              loading="lazy"/>
          ) : (
            <div className="flex h-full w-full items-center justify-center font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Image coming soon
            </div>
          )}
        </div>
        <header className="mb-1 flex items-baseline justify-between gap-4">
          <h3 className="font-body text-title-md text-light-on-surface">{product.name}</h3>
          <span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
            ${product.price}
          </span>
        </header>
        <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
      </Link>
      <footer className="mt-auto flex flex-col gap-1">
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || cartLoading || isUnavailable}
          className={`w-full border border-light-primary px-4 py-2.5 font-label text-label-lg uppercase tracking-widest transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            added
              ? "bg-light-primary text-light-on-primary"
              : "text-light-on-surface hover:bg-light-primary hover:text-light-on-primary"
          }`}
        >
          {cartLoading
            ? "Loading Bag..."
            : adding
            ? "Adding..."
            : isUnavailable
              ? "Sold Out"
              : hasVariants
                ? "Choose Options"
                : added
                  ? "Added to Bag"
                  : "Add to Bag"}
        </button>
        <p aria-live="polite" className="min-h-5 font-body text-body-md text-light-on-surface-variant">
          {notice}
        </p>
      </footer>
    </article>
  );
}
