"use client";

const fieldClass =
  "w-full border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0";

function getCategoryId(category) {
  return String(category.id || category._id || "");
}

export default function CategoryDetailsPanel({
  draft,
  categories,
  onChange,
}) {
  const parentOptions = categories.filter((category) => {
    const categoryId = getCategoryId(category);
    return categoryId !== draft.id && (category.isActive || categoryId === draft.parentId);
  });

  if (
    draft.parent &&
    !parentOptions.some((category) => getCategoryId(category) === draft.parentId)
  ) {
    parentOptions.unshift(draft.parent);
  }

  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Category Details</h2>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">
          ID {draft.id.slice(-8)}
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
            maxLength={100}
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
            aria-describedby="category-slug-help"
            className={`${fieldClass} bg-light-surface-container-low text-light-on-surface-variant`}
          />
          <span id="category-slug-help" className="font-body text-body-md text-light-on-surface-variant">
            Generated automatically from the category name when saved.
          </span>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Parent Category
          </span>
          <select
            value={draft.parentId}
            onChange={(event) => onChange("parentId", event.target.value)}
            className={fieldClass}
          >
            <option value="">None (Root)</option>
            {parentOptions.map((category) => (
              <option key={getCategoryId(category)} value={getCategoryId(category)}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Sort Order
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={draft.sortOrder}
            onChange={(event) => onChange("sortOrder", event.target.value)}
            className={`${fieldClass} font-mono text-mono-sm tabular-nums`}
          />
        </label>

        <label className="flex flex-col gap-2 sm:col-span-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Description
          </span>
          <textarea
            rows={4}
            value={draft.description}
            onChange={(event) => onChange("description", event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>
    </section>
  );
}
