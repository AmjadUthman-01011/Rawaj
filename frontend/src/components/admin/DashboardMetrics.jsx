import MetricCard from "./MetricCard";
import { metricRanges } from "./dashboardData";

export default function DashboardMetrics({ dateRange }) {
  const range = metricRanges[dateRange] || metricRanges["30d"];

  return (
    <section
      aria-label="Key Performance Metrics"
      className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        label="Total Users"
        icon="group"
        value={range.users}
        change="+12.4%"
        detail="142 new members this month"
      />
      <MetricCard
        label="Products"
        icon="inventory_2"
        value="64"
        change="62 IN STOCK"
        detail="2 low stock alerts active"
      />
      <MetricCard
        label="Categories"
        icon="category"
        value="06"
        detail="Top: Outerwear (38% share)"
      />
      <MetricCard
        label="Orders"
        icon="receipt_long"
        value={range.orders}
        change="+8.4%"
        detail={range.revenue}
      />
    </section>
  );
}
