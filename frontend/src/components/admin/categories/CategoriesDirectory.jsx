"use client";

import Image from "next/image";
import Link from "next/link";

const filters = [
  { value: "all", label: "All Categories" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "featured", label: "Featured" },
];

function getCategoryId(category) {
  return String(category.id || category._id || "");
}

function getParentName(category) {
  if (!category.parent) return "Root";
  return typeof category.parent === "object" ? (category.parent.name || "—") : "—";
}

function getImageUrl(image) {
  if (/^https?:\/\//i.test(image)) return image;
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");
  return `${apiOrigin}/${image.replace(/^\/+/, "")}`;
}

export default function CategoriesDirectory({
  categories,
  status,
  search,
  pagination,
  loading,
  busyCategoryId,
  onStatusChange,
  onSearchChange,
  onPageChange,
  onToggleStatus,
  onDelete,
}) {
  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-6 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter categories">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => onStatusChange(filter.value)}
              className={`px-3.5 py-2 font-label text-label-sm uppercase tracking-widest ${
                status === filter.value
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="relative flex w-full items-center lg:w-72">
          <span className="material-symbols-outlined absolute left-3 text-title-md text-light-on-surface-variant" aria-hidden="true">search</span>
          <input type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} aria-label="Search categories" placeholder="Search name, slug, or description..." className="w-full border border-light-outline-variant bg-light-surface py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-0" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-light-outline-variant">
              {["Category", "Parent", "Sort", "Featured", "Status", "Actions"].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0 last:pr-0">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {categories.map((category) => {
              const categoryId = getCategoryId(category);
              const busy = busyCategoryId === categoryId;
              return (
                <tr key={categoryId}>
                  <td className="py-4 pr-4">
                    <Link
                      href={`/admin/categories/${encodeURIComponent(categoryId)}`}
                      className="group flex items-center gap-3"
                    >
                      <div className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden bg-light-surface-container-low">
                        {category.image ? (
                          <Image
                            loading="lazy"
                            src={getImageUrl(category.image)}
                            alt=""
                            width={40}
                            height={48}
                            unoptimized
                            className="h-full w-full object-cover object-center"
                          />
                        ) : (
                          <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">category</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-body text-body-md text-light-on-surface group-hover:underline">
                          {category.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">
                          {category.slug}{category.description ? ` · ${category.description}` : ""}
                        </p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-4 font-mono text-mono-sm text-light-on-surface-variant">{getParentName(category)}</td>
                  <td className="px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">{Number(category.sortOrder) || 0}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${category.isFeatured ? "bg-olive-tint text-on-olive-tint" : "bg-light-surface-container-low text-light-on-surface-variant"}`}>
                      {category.isFeatured ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${category.isActive ? "bg-olive-tint text-on-olive-tint" : "bg-sand-light text-on-sand-light"}`}>
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      <button type="button" disabled={busy} onClick={() => onToggleStatus(category)} className="border-b border-light-outline-variant font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface disabled:cursor-not-allowed disabled:opacity-50">
                        {category.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button type="button" disabled={busy} onClick={() => onDelete(category)} className="font-label text-label-sm uppercase tracking-widest text-error hover:border-b hover:border-error disabled:cursor-not-allowed disabled:opacity-50">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!loading && categories.length === 0 && (
              <tr><td colSpan={6} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">No categories match your filters.</td></tr>
            )}
            {loading && (
              <tr><td colSpan={6} role="status" className="py-10 text-center font-body text-body-md text-light-on-surface-variant">Loading categories...</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-light-outline-variant pt-4 sm:flex-row sm:items-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {pagination.totalCategories || 0} categories · Page {pagination.currentPage || 1} of {Math.max(pagination.totalPages || 1, 1)}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" disabled={!pagination.hasPreviousPage || loading} onClick={() => onPageChange(pagination.currentPage - 1)} className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
          <button type="button" disabled={!pagination.hasNextPage || loading} onClick={() => onPageChange(pagination.currentPage + 1)} className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40">Next</button>
        </div>
      </div>
    </section>
  );
}
