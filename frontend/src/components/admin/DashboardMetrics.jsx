import MetricCard from "./MetricCard";

function formatCurrency(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format((Number(cents) || 0) / 100);
}

export default function DashboardMetrics({ metrics, dateRange, loading }) {
  const unavailable = !metrics && !loading;
  const value = (metric) => loading || unavailable
    ? "—"
    : Number(metrics?.[metric] || 0).toLocaleString();
  const newUsersBadge = loading || unavailable
    ? "—"
    : `${Number(metrics?.newUsers || 0).toLocaleString()} NEW`;
  const lowStockBadge = loading || unavailable
    ? "—"
    : `${Number(metrics?.lowStockProducts || 0).toLocaleString()} LOW`;
  const ordersBadge = loading || unavailable ? "—" : dateRange.toUpperCase();
  return (
    <section
      aria-label="Key Performance Metrics"
      className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        label="Total Users"
        icon="group"
        value={value("totalUsers")}
        change={newUsersBadge}
        detail={unavailable ? "Metrics unavailable" : `New registrations in ${dateRange.toUpperCase()}`}
      />
      <MetricCard
        label="Products"
        icon="inventory_2"
        value={value("totalProducts")}
        change={lowStockBadge}
        detail={unavailable ? "Metrics unavailable" : `${Number(metrics?.outOfStockProducts || 0).toLocaleString()} out of stock`}
      />
      <MetricCard
        label="Categories"
        icon="category"
        value={value("totalCategories")}
        change={unavailable ? "—" : "ACTIVE"}
        detail={unavailable ? "Metrics unavailable" : "Active catalog categories"}
      />
      <MetricCard
        label="Orders"
        icon="receipt_long"
        value={value("totalOrders")}
        change={ordersBadge}
        detail={unavailable ? "Metrics unavailable" : `Non-cancelled revenue: ${loading ? "—" : formatCurrency(metrics?.revenueCents)}`}
      />
    </section>
  );
}
