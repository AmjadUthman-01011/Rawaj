"use client";

const filters = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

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

function statusStyle(status) {
  if (status === "pending") return "bg-sand-light text-on-sand-light";
  if (status === "cancelled") return "bg-error text-on-error";
  if (status === "delivered") return "bg-light-surface-container text-light-on-surface";
  return "bg-olive-tint text-on-olive-tint";
}

export default function OrdersDirectory({
  orders,
  status,
  search,
  pagination,
  loading,
  selectedOrderId,
  onStatusChange,
  onSearchChange,
  onPageChange,
  onInspect,
}) {
  const currentPage = pagination.currentPage || 1;
  const totalPages = Math.max(pagination.totalPages || 1, 1);
  const firstItem = pagination.totalOrders ? (currentPage - 1) * (pagination.limit || 10) + 1 : 0;
  const lastItem = Math.min(currentPage * (pagination.limit || 10), pagination.totalOrders || 0);

  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-6 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter orders by status">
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
            aria-label="Search order number or customer"
            placeholder="Search order or customer..."
            className="w-full border border-light-outline-variant bg-light-surface py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-left">
          <thead>
            <tr className="border-b border-light-outline-variant">
              {["Order", "Customer", "Payment", "Total", "Status", "Actions"].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0 last:pr-0">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {orders.map((order) => {
              const selected = order.id === selectedOrderId;
              const itemCount = order.items.reduce((count, item) => count + (Number(item.quantity) || 0), 0);
              return (
                <tr key={order.id} className={selected ? "bg-light-surface-container-low/60" : ""}>
                  <td className="py-4 pr-4">
                    <button
                      type="button"
                      onClick={() => onInspect(order.id)}
                      disabled={loading}
                      className="font-mono text-mono-sm text-light-on-surface hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {order.orderNumber}
                    </button>
                    <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                      {formatDate(order.createdAt)} · {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-body text-body-md text-light-on-surface">{order.customer?.fullName || "—"}</p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">{order.customer?.email || "—"}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-mono-sm uppercase text-light-on-surface">{order.paymentMethod}</span>
                      <span className={`inline-block px-2 py-0.5 font-label text-label-sm uppercase tracking-widest ${
                        order.paymentStatus === "paid"
                          ? "bg-olive-tint text-on-olive-tint"
                          : order.paymentStatus === "refunded"
                            ? "bg-light-surface-container text-light-on-surface"
                            : "bg-sand-light text-on-sand-light"
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-mono-sm tabular-nums text-light-on-surface">
                    {formatCurrency(order.total, order.currency)}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${statusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => onInspect(order.id)}
                      disabled={loading}
                      className="border-b border-light-primary font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-olive hover:text-olive disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {selected && loading ? "Loading..." : "Inspect"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  No orders match your filters.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={6} role="status" className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  Loading orders...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col justify-between gap-4 border-t border-light-outline-variant pt-5 sm:flex-row sm:items-center">
        <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
          Showing {firstItem}–{lastItem} of {pagination.totalOrders || 0} orders
        </p>
        <nav aria-label="Orders Pagination" className="flex items-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage || loading}
            onClick={() => onPageChange(currentPage - 1)}
            className="inline-flex items-center gap-1 border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-light-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_left</span>
            <span>Prev</span>
          </button>
          <span className="px-2 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => onPageChange(currentPage + 1)}
            className="inline-flex items-center gap-1 border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-light-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Next</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_right</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
