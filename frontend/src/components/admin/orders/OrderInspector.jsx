"use client";

import Image from "next/image";

const statusTransitions = {
  pending: ["pending", "confirmed", "cancelled"],
  confirmed: ["confirmed", "shipped", "cancelled"],
  shipped: ["shipped", "delivered"],
  delivered: ["delivered"],
  cancelled: ["cancelled"],
};

function formatCurrency(value, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format((Number(value) || 0) / 100);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function getImageUrl(image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");
  return `${apiOrigin}/${image.replace(/^\/+/, "")}`;
}

function addressLines(address = {}) {
  return [
    [address.addressLine1, address.addressLine2].filter(Boolean).join(", "),
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "),
    address.country,
  ].filter(Boolean);
}

export default function OrderInspector({
  order,
  status,
  paymentStatus,
  busy,
  deleting,
  onStatusChange,
  onPaymentStatusChange,
  onSave,
  onDelete,
}) {
  if (!order) {
    return (
      <section className="flex min-h-40 items-center justify-center border border-light-outline-variant bg-light-surface-container-lowest p-6 text-center font-body text-body-md text-light-on-surface-variant">
        Select an order to inspect its details.
      </section>
    );
  }

  const address = addressLines(order.shippingAddress);
  const statuses = statusTransitions[order.status] || [order.status];

  return (
    <section id="selected-order-inspector" className="flex scroll-mt-24 flex-col gap-6 border border-light-primary bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Selected Order
          </span>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {order.orderNumber}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="detail-order-status">Order status</label>
          <select
            id="detail-order-status"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          >
            {statuses.map((value) => (
              <option key={value} value={value}>status: {value}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="detail-payment-status">Payment status</label>
          <select
            id="detail-payment-status"
            value={paymentStatus}
            onChange={(event) => onPaymentStatusChange(event.target.value)}
            className="border border-light-outline-variant bg-light-surface px-3.5 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0"
          >
            {["unpaid", "paid", "refunded"].map((value) => (
              <option key={value} value={value}>payment: {value}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={onSave}
            disabled={busy || (status === order.status && paymentStatus === order.paymentStatus)}
            className="bg-light-primary px-5 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-olive disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Updating..." : "Update Order"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <section className="flex flex-col gap-2 border border-light-outline-variant bg-light-surface p-5">
              <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Customer
              </h3>
              <p className="font-body text-body-md text-light-on-surface">{order.customer?.fullName || "—"}</p>
              <p className="break-all font-mono text-mono-sm text-light-on-surface-variant">{order.customer?.email || "—"}</p>
              <p className="font-mono text-mono-sm text-light-on-surface-variant">{order.customer?.phone || "—"}</p>
            </section>
            <section className="flex flex-col gap-2 border border-light-outline-variant bg-light-surface p-5">
              <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Shipping Address
              </h3>
              {address.length ? address.map((line) => (
                <p key={line} className="font-body text-body-md text-light-on-surface-variant">{line}</p>
              )) : <p className="font-body text-body-md text-light-on-surface-variant">Address unavailable.</p>}
            </section>
          </div>

          <section className="flex flex-col gap-4 border border-light-outline-variant bg-light-surface p-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                Items
              </h3>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                {order.items.length} {order.items.length === 1 ? "ITEM" : "ITEMS"}
              </span>
            </div>
            {order.items.map((item, index) => {
              const imageUrl = getImageUrl(item.image);
              return (
                <div key={`${item.productId}-${index}`} className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="relative flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden bg-light-surface-container-low">
                      {imageUrl ? (
                        <Image loading="lazy" src={imageUrl} alt="" fill unoptimized sizes="48px" className="object-cover object-center" />
                      ) : (
                        <span className="material-symbols-outlined text-light-on-surface-variant" aria-hidden="true">image</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-body text-body-md text-light-on-surface">{item.name}</p>
                      <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                        Qty {item.quantity} × {formatCurrency(item.unitPrice, order.currency)}
                        {item.variant?.size ? ` · ${item.variant.size}` : ""}
                        {item.variant?.color ? ` · ${item.variant.color}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-mono-sm tabular-nums text-light-on-surface">
                    {formatCurrency(item.lineTotal, order.currency)}
                  </span>
                </div>
              );
            })}
          </section>

          <section className="flex flex-col gap-1.5 border border-light-outline-variant bg-light-surface p-5">
            <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Customer Note
            </h3>
            <p className="whitespace-pre-wrap font-mono text-mono-sm text-light-on-surface-variant">
              {order.customerNote || "No note provided."}
            </p>
          </section>
        </div>

        <aside className="flex flex-col gap-6 lg:col-span-4">
          <section className="flex flex-col gap-3 border border-light-outline-variant bg-light-surface p-5">
            <h3 className="border-b border-light-outline-variant pb-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Financial Breakdown
            </h3>
            {[
              ["Subtotal", order.subtotal],
              ["Shipping Fee", order.shippingFee],
              ["Tax", order.tax],
              ["Discount", -(Number(order.discount) || 0)],
            ].map(([label, amount]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <span className="font-body text-body-md text-light-on-surface-variant">{label}</span>
                <span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
                  {formatCurrency(amount, order.currency)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant pt-3">
              <span className="font-body text-title-md text-light-on-surface">Total ({order.currency})</span>
              <span className="font-mono text-title-md tabular-nums text-light-on-surface">
                {formatCurrency(order.total, order.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-body text-body-md text-light-on-surface-variant">Payment Method</span>
              <span className="font-mono text-mono-sm uppercase text-light-on-surface">{order.paymentMethod}</span>
            </div>
          </section>

          <section className="flex flex-col gap-3 border border-light-outline-variant bg-light-surface p-5">
            <h3 className="border-b border-light-outline-variant pb-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              Record Metadata
            </h3>
            {[
              ["_id", order.id],
              ["Created At", formatDate(order.createdAt)],
              ["Updated At", formatDate(order.updatedAt)],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{label}</span>
                <span className="break-all font-mono text-mono-sm tabular-nums text-light-on-surface">{value || "—"}</span>
              </div>
            ))}
          </section>

          {["pending", "cancelled"].includes(order.status) && (
            <section className="flex flex-col gap-3 border border-error/40 bg-light-surface p-5">
              <h3 className="font-label text-label-sm uppercase tracking-widest text-error">
                Delete Order
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Only pending or cancelled orders can be deleted.
              </p>
              <button
                type="button"
                onClick={onDelete}
                disabled={busy || deleting}
                className="w-full border border-error px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-error transition-colors hover:bg-error hover:text-on-error disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete Order"}
              </button>
            </section>
          )}
        </aside>
      </div>
    </section>
  );
}
