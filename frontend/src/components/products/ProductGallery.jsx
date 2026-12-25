"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export default function ProductGallery({ product }) {
  const images = Array.isArray(product.images)
    ? product.images.filter((image) => typeof image === "string" && image)
    : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const galleryRef = useRef(null);

  function scrollToImage(index) {
    const gallery = galleryRef.current;
    if (!gallery) return;
    gallery.scrollTo({ left: index * gallery.clientWidth, behavior: "smooth" });
    setActiveIndex(index);
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={galleryRef}
        role="region"
        aria-label={`${product.name} images`}
        tabIndex={0}
        onScroll={(event) => {
          const gallery = event.currentTarget;
          const index = Math.round(gallery.scrollLeft / gallery.clientWidth);
          setActiveIndex((current) => current === index ? current : index);
        }}
        className="scrollbar-hidden flex aspect-[3/4] w-full snap-x snap-mandatory overflow-x-auto scroll-smooth bg-light-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
      >
        {images.length > 0 ? images.map((image, index) => (
          <div key={`${image}-${index}`} className="relative h-full w-full shrink-0 snap-center">
            <Image
            loading="lazy"
              src={image}
              alt={`${product.name} product view ${index + 1}`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
        )) : (
          <div className="flex h-full w-full shrink-0 items-center justify-center font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Image coming soon
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="scrollbar-hidden flex gap-4 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => scrollToImage(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`relative aspect-[3/4] w-20 shrink-0 overflow-hidden border bg-light-surface-container-low transition-colors sm:w-24 ${
                activeIndex === index
                  ? "border-light-primary"
                  : "border-light-outline-variant hover:border-light-primary"
              }`}
            >
              <Image loading="lazy" src={image} alt="" fill unoptimized sizes="96px" className="object-cover object-center" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
