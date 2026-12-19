"use client";

export default function CategoriesStatistics({ total, featured }) {
  return (
    <section aria-label="Categories Statistics" className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <article className="flex flex-col justify-between gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Total Categories
          </span>
          <span className="material-symbols-outlined text-title-md text-olive" aria-hidden="true">
            category
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 font-mono text-headline-lg-mobile tabular-nums text-light-on-surface lg:text-headline-lg">
            {String(total).padStart(2, "0")}
          </span>
          <span className="shrink-0 bg-olive-tint px-2 py-0.5 font-mono text-mono-sm tabular-nums text-on-olive-tint">
            ACTIVE
          </span>
        </div>
        <span className="font-body text-body-md text-light-on-surface-variant">
          Root and nested catalog nodes
        </span>
      </article>

      <article className="flex flex-col justify-between gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Featured Categories
          </span>
          <span className="material-symbols-outlined text-title-md text-olive" aria-hidden="true">
            star
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 font-mono text-headline-lg-mobile tabular-nums text-light-on-surface lg:text-headline-lg">
            {String(featured).padStart(2, "0")}
          </span>
          <span className="shrink-0 bg-sand-light px-2 py-0.5 font-mono text-mono-sm tabular-nums text-on-sand-light">
            FEATURED
          </span>
        </div>
        <span className="font-body text-body-md text-light-on-surface-variant">
          Highlighted in storefront navigation
        </span>
      </article>
    </section>
  );
}
