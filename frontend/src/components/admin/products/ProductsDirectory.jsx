"use client";

import Image from "next/image";
import Link from "next/link";

const filters = [
  { value: "all", label: "All Products" },
  { value: "In Stock", label: "In Stock" },
  { value: "Low Stock", label: "Low Stock" },
  { value: "Out of Stock", label: "Out of Stock" },
];

export function getStockStatus(stock) {
  if (stock <= 0) return "Out of Stock";
  return stock < 10 ? "Low Stock" : "In Stock";
}

function ProductRow({ product, busy, onRestock, onDelete }) {
  const status = getStockStatus(Number(product.stock) || 0);
  const statusClass = status === "In Stock"
    ? "bg-olive-tint text-on-olive-tint"
    : status === "Low Stock"
      ? "bg-sand-light text-on-sand-light"
      : "bg-error text-on-error";
  const productId = String(product.id || product._id || "");
  const image = product.images?.[0];

  return (
    <tr>
      <td className="py-4 pr-4">
        <Link
          href={`/admin/products/${encodeURIComponent(productId)}`}
          className="group flex items-center gap-3"
        >
          <div className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden bg-light-surface-container-low">
            {image ? (
              <Image
                src={image}
                alt=""
                width={40}
                height={48}
                unoptimized
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <span className="material-symbols-outlined text-light-on-surface-variant" aria-hidden="true">
                image
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-body text-body-md text-light-on-surface group-hover:underline">
              {product.name}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant" title={productId}>
              ID {productId.slice(-8)}
            </p>
          </div>
        </Link>
      </td>
      <td className="px-4 py-4 font-body text-body-md text-light-on-surface-variant">{product.category}</td>
      <td className="whitespace-nowrap px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(product.price) || 0)}
      </td>
      <td className="px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
        {Number(product.stock) || 0}
      </td>
      <td className="px-4 py-4">
        <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${statusClass}`}>
          {status}
        </span>
      </td>
      <td className="py-4 pl-4 text-right">
        <div className="inline-flex items-center gap-3">
          <button
            type="button"
            onClick={() => onRestock(product)}
            disabled={busy}
            className="whitespace-nowrap border-b border-light-outline-variant font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface disabled:cursor-not-allowed disabled:opacity-50"
          >
            +10 Stock
          </button>
          <button
            type="button"
            onClick={() => onDelete(product)}
            disabled={busy}
            className="font-label text-label-sm uppercase tracking-widest text-error hover:border-b hover:border-error disabled:cursor-not-allowed disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function ProductsDirectory({
  products,
  status,
  search,
  pagination,
  loading,
  busyProductId,
  onStatusChange,
  onSearchChange,
  onPageChange,
  onRestock,
  onDelete,
}) {
  const visibleProducts = status === "all"
    ? products
    : products.filter((product) => getStockStatus(Number(product.stock) || 0) === status);

  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-6 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter products by stock status">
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
          <span className="material-symbols-outlined absolute left-3 text-title-md text-light-on-surface-variant" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search products by name or description"
            placeholder="Search products..."
            className="w-full border border-light-outline-variant bg-light-surface py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b border-light-outline-variant">
              {["Product", "Category", "Price", "Stock", "Status", "Actions"].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0 last:pr-0">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {visibleProducts.map((product) => {
              const productId = String(product.id || product._id);
              return (
                <ProductRow
                  key={productId}
                  product={product}
                  busy={busyProductId === productId}
                  onRestock={onRestock}
                  onDelete={onDelete}
                />
              );
            })}
            {!loading && visibleProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  {products.length ? "No products on this page match this stock status." : "No products match your search."}
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={6} role="status" className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  Loading products...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col justify-between gap-3 border-t border-light-outline-variant pt-4 sm:flex-row sm:items-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {pagination.totalProducts || 0} products · Page {pagination.currentPage || 1} of {Math.max(pagination.totalPages || 1, 1)}
          {status !== "all" ? " · Stock filters apply to this page" : ""}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage || loading}
            onClick={() => onPageChange(pagination.currentPage - 1)}
            className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => onPageChange(pagination.currentPage + 1)}
            className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
