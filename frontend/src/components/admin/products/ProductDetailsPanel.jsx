"use client";

const fieldClass =
  "w-full border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0";

export default function ProductDetailsPanel({
  draft,
  categories,
  onChange,
}) {
  const categoryNames = categories
    .map((category) => category.name)
    .filter(Boolean);
  if (draft.category && !categoryNames.includes(draft.category)) {
    categoryNames.unshift(draft.category);
  }

  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Product Details</h2>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          ID {String(draft.id).slice(-8)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Name
          </span>
          <input
            type="text"
            required
            value={draft.name}
            onChange={(event) => onChange("name", event.target.value)}
            className={fieldClass}
          />
        </label>

        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Slug
          </span>
          <input
            type="text"
            readOnly
            value={draft.slug}
            aria-describedby="product-slug-help"
            className={`${fieldClass} bg-light-surface-container-low text-light-on-surface-variant`}
          />
          <span id="product-slug-help" className="font-body text-body-md text-light-on-surface-variant">
            Generated automatically from the product name when saved.
          </span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Category
          </span>
          <select
            required
            value={draft.category}
            onChange={(event) => onChange("category", event.target.value)}
            className={fieldClass}
          >
            <option value="" disabled>Select category</option>
            {categoryNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Price ($)
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={draft.price}
            onChange={(event) => onChange("price", event.target.value)}
            className={`${fieldClass} font-mono text-mono-sm tabular-nums`}
          />
        </label>

        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Description
          </span>
          <textarea
            rows={4}
            required
            value={draft.description}
            onChange={(event) => onChange("description", event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>
    </section>
  );
}
