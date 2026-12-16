"use client";

import { useState } from "react";
import { recentOrders } from "./dashboardData";

const filters = ["all", "processing", "shipped", "delivered"];

const statusStyles = {
  processing: "bg-sand-light text-on-sand-light",
  shipped: "bg-olive-tint text-on-olive-tint",
  delivered: "bg-light-surface-container text-light-on-surface",
};

export default function RecentOrders() {
  const [filter, setFilter] = useState("all");
  const filteredOrders = filter === "all"
    ? recentOrders
    : recentOrders.filter((order) => order.status === filter);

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
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter orders">
          {filters.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-1.5 font-label text-label-sm uppercase tracking-widest ${
                filter === status
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              }`}
            >
              {status === "all" ? "All" : status}
            </button>
          ))}
        </div>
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
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td className="whitespace-nowrap py-4 pr-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
                  #{order.id}
                </td>
                <td className="px-4 py-4 font-body text-body-md text-light-on-surface">
                  {order.client}
                </td>
                <td className="px-4 py-4 font-body text-body-md text-light-on-surface-variant">
                  {order.pieces}
                </td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
                  ${order.total}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${statusStyles[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="whitespace-nowrap py-4 pl-4 text-right font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                  {order.date}
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-light-on-surface-variant">
                  No orders match this status.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
