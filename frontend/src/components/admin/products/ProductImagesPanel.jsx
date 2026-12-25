"use client";

import Image from "next/image";

export default function ProductImagesPanel({ images, busy, onUpload }) {
  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Images</h2>
          <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {images.length} {images.length === 1 ? "ITEM" : "ITEMS"}
          </span>
        </div>
        <label className={`inline-flex cursor-pointer items-center gap-1.5 border border-light-primary px-4 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors hover:bg-light-primary hover:text-light-on-primary ${busy ? "pointer-events-none opacity-50" : ""}`}>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add_photo_alternate</span>
          <span>{busy ? "Uploading..." : "Upload Photos"}</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            multiple
            disabled={busy}
            onChange={(event) => {
              const files = Array.from(event.target.files || []);
              event.target.value = "";
              if (files.length) onUpload(files);
            }}
            className="sr-only"
          />
        </label>
      </div>

      {images.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {images.map((image, index) => (
            <article
              key={`${image}-${index}`}
              className={`flex flex-col gap-2.5 border bg-light-surface p-3 ${
                index === 0 ? "border-light-primary" : "border-light-outline-variant"
              }`}
            >
              <div className="relative aspect-square bg-light-surface-container-low">
                <Image
                  loading="lazy"
                  src={image}
                  alt={`Product image ${index + 1}`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                {index === 0 ? (
                  <span className="bg-olive-tint px-2 py-0.5 font-label text-label-sm uppercase tracking-widest text-on-olive-tint">
                    Primary
                  </span>
                ) : (
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    Image {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex min-h-40 flex-col items-center justify-center gap-2 border border-dashed border-light-outline-variant px-4 text-center">
          <span className="material-symbols-outlined text-headline-sm text-light-on-surface-variant" aria-hidden="true">
            image
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant">No product images yet.</p>
        </div>
      )}
    </section>
  );
}
