"use client";

import { useState } from "react";

export default function ProductGallery({ product }) {
  const images = Array.isArray(product.images)
    ? product.images.filter((image) => typeof image === "string" && image)
    : [];
  const [activeImage, setActiveImage] = useState(images[0] || "");

  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-[3/4] w-full bg-light-surface-container-low overflow-hidden">
        {activeImage ? (
          <img
            src={activeImage}
            alt={`${product.name} product view`}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Image coming soon
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-4">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveImage(image)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeImage === image}
              className={`aspect-[3/4] bg-light-surface-container-low overflow-hidden border transition-colors ${
                activeImage === image
                  ? "border-light-primary"
                  : "border-light-outline-variant hover:border-light-primary"
              }`}
            >
              <img
                src={image}
                alt=""
                className="w-full h-full object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
