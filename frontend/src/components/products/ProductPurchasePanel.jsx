"use client";

import { useState } from "react";

export default function ProductPurchasePanel({
  product,
  addItem,
  isAdding,
  cartLoading,
}) {
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0;
  const variants = Array.isArray(product.variants)
    ? product.variants.filter((variant) => variant.isActive !== false)
    : [];
  const soldOut = hasVariants
    ? !variants.some((variant) => variant.stock > 0)
    : product.stock < 1;
  const colors = [...new Set(variants.map((variant) => variant.color).filter(Boolean))];
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [selectedSize, setSelectedSize] = useState("");
  const [notice, setNotice] = useState("");
  const sizes = [
    ...new Set(
      variants
        .filter((variant) => !selectedColor || variant.color === selectedColor)
        .map((variant) => variant.size)
        .filter(Boolean)
    ),
  ];
  const selectedVariant = variants.find(
    (variant) =>
      variant.size === selectedSize &&
      (!selectedColor || variant.color === selectedColor)
  );
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(selectedVariant?.price ?? product.price) || 0);

  async function addToBag() {
    if (hasVariants && !selectedVariant) {
      setNotice("Please select a size before adding this item to your bag.");
      return;
    }
    if (selectedVariant && selectedVariant.stock < 1) {
      setNotice("This size is currently out of stock.");
      return;
    }
    if (!selectedVariant && product.stock < 1) {
      setNotice("This item is currently out of stock.");
      return;
    }
    setNotice("Adding to your bag...");
    try {
      await addItem({
        productId: product._id,
        variantId: selectedVariant?._id,
      });
      setNotice("Added to your bag.");
    } catch (error) {
      setNotice(error.response?.data?.message || "Unable to add this item.");
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <div>
        <p className="font-label text-label-sm uppercase tracking-widest text-olive mb-3">
          {product.category}
        </p>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
          {product.name}
        </h1>
        <p className="mt-4 font-mono text-title-md text-light-on-surface tabular-nums">
          {price}
        </p>
      </div>

      <p className="font-body text-body-md leading-7 text-light-on-surface-variant">
        {product.description}
      </p>

      {colors.length > 0 && (
        <fieldset>
          <legend className="font-label text-label-sm uppercase tracking-widest text-light-on-surface mb-3">
            Color <span className="text-light-on-surface-variant">{selectedColor}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => {
                  setSelectedColor(color);
                  setSelectedSize("");
                  setNotice("");
                }}
                aria-pressed={selectedColor === color}
                className={`border px-4 py-2 font-label text-label-sm transition-colors ${
                  selectedColor === color
                    ? "border-light-primary bg-light-primary text-light-on-primary"
                    : "border-light-outline-variant text-light-on-surface hover:border-light-primary"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="font-label text-label-sm uppercase tracking-widest text-light-on-surface mb-3">
            Select size
          </legend>
          <div className="grid grid-cols-6 gap-2">
            {sizes.map((size) => {
              const variant = variants.find(
                (item) => item.size === size && (!selectedColor || item.color === selectedColor)
              );
              const unavailable = !variant || variant.stock < 1;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setSelectedSize(size);
                    setNotice("");
                  }}
                  disabled={unavailable}
                  aria-pressed={selectedSize === size}
                  className={`border py-2.5 font-label text-label-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    selectedSize === size
                      ? "border-light-primary bg-light-primary text-light-on-primary"
                      : "border-light-outline-variant text-light-on-surface hover:border-light-primary"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
          <p className="mt-3 font-body text-body-md text-light-on-surface-variant">
            {selectedVariant
              ? `${selectedVariant.stock} available`
              : "Choose an available size"}
          </p>
        </fieldset>
      )}

      <button
        type="button"
        onClick={addToBag}
        disabled={isAdding || cartLoading || soldOut}
        className="w-full bg-light-primary py-4 px-6 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-olive"
      >
        {cartLoading
          ? "Loading Bag..."
          : isAdding
            ? "Adding..."
            : soldOut
              ? "Sold Out"
              : "Add to Bag"}
      </button>
      <p aria-live="polite" className="min-h-5 font-body text-body-md text-light-on-surface-variant">
        {notice}
      </p>

      <div className="border-t border-light-outline-variant pt-5 flex flex-col gap-3">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Complimentary shipping on orders over $150.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Thoughtfully made with quality materials for lasting wear.
        </p>
      </div>
    </div>
  );
}
