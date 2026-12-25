"use client";

import Image from "next/image";
import { useState } from "react";

const fulfillmentSteps = [
  { label: "Placed", icon: "check_circle" },
  { label: "Preparing", icon: "inventory_2" },
  { label: "Dispatched", icon: "local_shipping" },
  { label: "Delivered", icon: "home" },
];

const statusLabels = {
  pending: "Processing",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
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
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" });
}

function getImageUrl(image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;

  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");
  return `${apiOrigin}/${image.replace(/^\/+/, "")}`;
}

function getStatusStyle(status) {
  if (status === "pending") return "bg-sand-light text-on-sand-light";
  if (status === "cancelled") return "bg-error text-on-error";
  if (status === "delivered") return "bg-light-surface-container text-light-on-surface";
  return "bg-olive-tint text-on-olive-tint";
}

function getAddressLines(address = {}) {
  return [
    [address.addressLine1, address.addressLine2].filter(Boolean).join(", "),
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "),
    address.country,
  ].filter(Boolean);
}

function OrderItem({ item, currency }) {
  const imageUrl = getImageUrl(item.image);
  const variant = [item.variant?.color, item.variant?.size].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        <div className="relative w-16 h-20 bg-light-surface-container-low shrink-0 overflow-hidden">
          {imageUrl ? (
            <Image loading="lazy" src={imageUrl} alt="" fill unoptimized sizes="64px" className="object-cover object-center" />
          ) : (
            <span className="material-symbols-outlined absolute inset-0 m-auto text-light-on-surface-variant" aria-hidden="true">
              image
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-body text-title-md text-light-on-surface">{item.name}</p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {[variant, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <span className="shrink-0 font-mono text-mono-sm text-light-on-surface tabular-nums">
        {formatCurrency(item.lineTotal, currency)}
      </span>
    </div>
  );
}

function OrderDetails({ order }) {
  const addressLines = getAddressLines(order.shippingAddress);
  const paymentMethod = order.paymentMethod === "cod"
    ? "Cash on Delivery"
    : order.paymentMethod?.toUpperCase();

  return (
    <div className="border-t border-light-outline-variant pt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="flex flex-col gap-1.5">
        <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          Shipping Address
        </h3>
        <p className="font-body text-body-md text-light-on-surface">{order.customer?.fullName || "—"}</p>
        {addressLines.length ? addressLines.map((line) => (
          <p key={line} className="font-body text-body-md text-light-on-surface-variant">{line}</p>
        )) : (
          <p className="font-body text-body-md text-light-on-surface-variant">Address unavailable.</p>
        )}
        {order.customer?.phone && (
          <p className="font-mono text-mono-sm text-light-on-surface-variant">{order.customer.phone}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          Payment Status
        </h3>
        <p className="font-body text-body-md text-light-on-surface">
          {paymentMethod} · {order.paymentStatus || "unpaid"}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          Summary
        </h3>
        {[
          ["Subtotal", order.subtotal],
          ["Shipping", order.shippingFee],
          ["Tax", order.tax],
          ["Discount", -(Number(order.discount) || 0)],
        ].map(([label, amount]) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <span className="font-body text-body-md text-light-on-surface-variant">{label}</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {formatCurrency(amount, order.currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrderCard({ order }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const currentStep = ["pending", "confirmed", "shipped", "delivered"].indexOf(order.status);
  const statusLabel = statusLabels[order.status] || order.status;
  const itemCount = (order.items || []).reduce((count, item) => count + (Number(item.quantity) || 0), 0);

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Order Number</span>
            <span className="font-mono text-mono-sm text-light-on-surface break-all">{order.orderNumber}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Placed On</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{formatDate(order.createdAt)}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Payment</span>
            <span className="font-body text-body-md text-light-on-surface">
              {order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod?.toUpperCase()}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Total</span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {formatCurrency(order.total, order.currency)}
            </span>
          </div>
        </div>
        <span className={`inline-block self-start px-3 py-1 font-label text-label-sm uppercase tracking-widest ${getStatusStyle(order.status)}`}>
          {statusLabel}
        </span>
      </div>

      {order.status !== "cancelled" && (
        <ol aria-label="Order fulfillment progress" className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-light-surface p-4 border border-light-outline-variant">
          {fulfillmentSteps.map((step, index) => {
            const complete = index <= currentStep;
            return (
              <li key={step.label} className="flex items-center gap-2">
                <span className={`material-symbols-outlined text-title-md ${complete ? "text-olive" : "text-light-on-surface-variant"}`} aria-hidden="true">
                  {step.icon}
                </span>
                <span className={`font-label text-label-sm uppercase tracking-widest ${complete ? "text-light-on-surface" : "text-light-on-surface-variant"}`}>
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-col gap-4">
        {(order.items || []).map((item, index) => (
          <OrderItem key={`${item.productId}-${index}`} item={item} currency={order.currency} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant pt-5">
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {itemCount} {itemCount === 1 ? "ITEM" : "ITEMS"}
        </span>
        <button
          type="button"
          aria-expanded={detailsOpen}
          onClick={() => setDetailsOpen((open) => !open)}
          className="px-4 py-2.5 border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm uppercase tracking-widest transition-colors"
        >
          {detailsOpen ? "Hide Details" : "Order Details"}
        </button>
      </div>
      {detailsOpen && <OrderDetails order={order} />}
    </article>
  );
}
