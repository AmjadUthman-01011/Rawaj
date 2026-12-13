"use client";
import { useState } from "react";
import Link from "next/link";

export default function ProductCard({ product, onAdd }) {
  const [added, setAdded] = useState(false);
  const productUrl = `/products/${product._id}`;
  const image = product.images?.[0] || product.image;
  const description = product.description || product.category;

  function handleAdd() {
    onAdd();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return <article className="group flex flex-col h-full bg-light-surface">
    <Link href={productUrl} className="flex flex-col mb-4">
      <div className="aspect-[3/4] bg-light-surface-container-low overflow-hidden mb-4">
        {image ? (
          <img
            src={image}
            alt={`${product.name} product view`}
            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-350"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Image coming soon
          </div>
        )}
      </div>
      <header className="flex items-baseline justify-between gap-4 mb-1">
        <h3 className="font-body text-title-md text-light-on-surface">{product.name}</h3>
        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
          ${product.price}
        </span>
      </header>
      <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
    </Link>
    <footer className="mt-auto gap-1 flex flex-col">
      <button
        type="button"
        onClick={handleAdd}
        className={`w-full border border-light-primary py-2.5 px-4 font-label text-label-lg uppercase tracking-widest transition-colors ${
          added
            ? "bg-light-primary text-light-on-primary"
            : "text-light-on-surface hover:bg-light-primary hover:text-light-on-primary"
        }`}
      >
        {added ? "Added to Bag" : "Add to Bag"}
      </button>
    </footer>
  </article>;
}
