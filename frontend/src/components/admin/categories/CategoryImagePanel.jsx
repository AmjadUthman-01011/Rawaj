"use client";

import Image from "next/image";

export default function CategoryImagePanel({ image, busy, onUpload }) {
  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">Image</h2>
          <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {image ? "1 ITEM" : "0 ITEMS"}
          </span>
        </div>
        <label className={`inline-flex cursor-pointer items-center gap-1.5 border border-light-primary px-4 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors hover:bg-light-primary hover:text-light-on-primary ${busy ? "pointer-events-none opacity-50" : ""}`}>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add_photo_alternate</span>
          <span>{busy ? "Uploading..." : image ? "Replace Image" : "Upload Image"}</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) onUpload(file);
            }}
            className="sr-only"
          />
        </label>
      </div>

      {image ? (
        <div className="max-w-sm border border-light-primary bg-light-surface p-3">
          <div className="relative aspect-[4/3] bg-light-surface-container-low">
            <Image
              loading="lazy"
              src={image}
              alt="Category"
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 384px"
              className="object-cover object-center"
            />
          </div>
          <p className="mt-2 break-all font-mono text-mono-sm text-light-on-surface-variant">
            {image.split("/").pop()}
          </p>
        </div>
      ) : (
        <div className="flex min-h-40 flex-col items-center justify-center gap-2 border border-dashed border-light-outline-variant px-4 text-center">
          <span className="material-symbols-outlined text-headline-sm text-light-on-surface-variant" aria-hidden="true">
            image
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant">No category image yet.</p>
        </div>
      )}
    </section>
  );
}
