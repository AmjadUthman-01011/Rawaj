"use client";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

export default function CategoryManagementPanels({
  category,
  draft,
  onChange,
  onDelete,
  deleting,
  saving,
}) {
  const metadata = [
    ["ObjectId (_id)", draft.id],
    ["createdAt", formatDate(category.createdAt)],
    ["updatedAt", formatDate(category.updatedAt)],
  ];

  return (
    <>
      <section className="flex flex-col gap-5 border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-sm text-light-on-surface">
          Visibility &amp; Flags
        </h2>
        {[
          ["isActive", "Active"],
          ["isFeatured", "Featured"],
        ].map(([field, label], index) => (
          <label
            key={field}
            className={`flex cursor-pointer items-center justify-between gap-4 ${
              index ? "border-t border-light-outline-variant pt-4" : ""
            }`}
          >
            <div className="flex flex-col gap-0.5">
              <span className="font-body text-body-md text-light-on-surface">{label} ({field})</span>
              <span className="font-mono text-mono-sm text-olive">{String(draft[field])}</span>
            </div>
            <input
              type="checkbox"
              checked={draft[field]}
              onChange={(event) => onChange(field, event.target.checked)}
              className="rounded-none border-light-outline text-light-primary focus:ring-light-primary"
            />
          </label>
        ))}
      </section>

      <section className="flex flex-col gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-sm text-light-on-surface">
          Record Metadata
        </h2>
        {metadata.map(([label, value], index) => (
          <div key={label} className={`flex flex-col gap-1 ${index ? "border-t border-light-outline-variant pt-3" : ""}`}>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              {label}
            </span>
            <span className="break-all font-mono text-mono-sm tabular-nums text-light-on-surface">
              {value}
            </span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Delete Category</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Permanently remove this category. Categories with products or subcategories cannot be deleted.
        </p>
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting || saving}
          className="w-full border border-error px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-error transition-colors hover:bg-error hover:text-on-error disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleting ? "Deleting..." : "Delete Category"}
        </button>
      </section>
    </>
  );
}
