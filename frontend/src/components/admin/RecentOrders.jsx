"use client";

import Link from "next/link";

function formatCurrency(cents, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format((Number(cents) || 0) / 100);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function statusStyle(status) {
  if (status === "pending") return "bg-sand-light text-on-sand-light";
  if (status === "cancelled") return "bg-error text-on-error";
  if (status === "delivered") return "bg-light-surface-container text-light-on-surface";
  return "bg-olive-tint text-on-olive-tint";
}

export default function RecentOrders({ orders, loading, unavailable }) {

  return (
    <section
      id="recent-orders"
      aria-labelledby="recent-orders-heading"
      className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="mb-1 block font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Fulfillment
          </span>
          <h2 id="recent-orders-heading" className="font-headline text-headline-sm text-light-on-surface">
            Recent Orders
          </h2>
        </div>
        <Link href="/admin/orders" className="self-start border-b border-light-primary pb-1 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:text-olive sm:self-auto">
          View All Orders
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-light-outline-variant">
              {["Order", "Client", "Pieces", "Total", "Status", "Date"].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0 last:pr-0"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="whitespace-nowrap py-4 pr-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
                  {order.orderNumber}
                </td>
                <td className="px-4 py-4 font-body text-body-md text-light-on-surface">
                  {order.customerName}
                </td>
                <td className="px-4 py-4 font-body text-body-md text-light-on-surface-variant">
                  {order.items.map((item) => item.name).join(", ")}
                </td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
                  {formatCurrency(order.total, order.currency)}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${statusStyle(order.status)}`}>
                    {order.status}
                  </span>
                </td>
                <td className="whitespace-nowrap py-4 pl-4 text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                  {formatDate(order.createdAt)}
                </td>
              </tr>
            ))}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-light-on-surface-variant">
                  {unavailable ? "Recent orders are unavailable." : "No recent orders."}
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={6} role="status" className="py-8 text-center text-light-on-surface-variant">
                  Loading recent orders...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
