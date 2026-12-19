function getUtcDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function getStartOfToday() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function formatDateLabel(dateKey, options = { month: "short", day: "numeric" }) {
  return new Date(`${dateKey}T00:00:00Z`).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

function formatCurrency(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format((Number(cents) || 0) / 100);
}

function buildBuckets(revenueByDay, range) {
  const dailyValues = new Map(revenueByDay.map((entry) => [entry.date, entry.revenueCents]));
  const today = getStartOfToday();
  const daily = [];
  const start = range === "qtd"
    ? new Date(Date.UTC(today.getUTCFullYear(), Math.floor(today.getUTCMonth() / 3) * 3, 1))
    : new Date(today);
  if (range !== "qtd") {
    start.setUTCDate(start.getUTCDate() - (range === "7d" ? 6 : 29));
  }
  for (const date = new Date(start); date <= today; date.setUTCDate(date.getUTCDate() + 1)) {
    const key = getUtcDateKey(date);
    daily.push({ key, revenueCents: dailyValues.get(key) || 0 });
  }

  if (range === "7d") {
    return daily.map((entry) => ({
      label: formatDateLabel(entry.key, { weekday: "short" }),
      revenueCents: entry.revenueCents,
    }));
  }

  if (range === "qtd") {
    const quarterStartMonth = Math.floor(today.getUTCMonth() / 3) * 3;
    const months = [];
    for (let month = quarterStartMonth; month <= today.getUTCMonth(); month += 1) {
      const monthDate = new Date(Date.UTC(today.getUTCFullYear(), month, 1));
      const keyPrefix = getUtcDateKey(monthDate).slice(0, 7);
      months.push({
        label: formatDateLabel(`${keyPrefix}-01`, { month: "short" }),
        revenueCents: daily
          .filter((entry) => entry.key.startsWith(keyPrefix))
          .reduce((sum, entry) => sum + entry.revenueCents, 0),
      });
    }
    return months;
  }

  const weeks = [];
  for (let index = 0; index < daily.length; index += 6) {
    const entries = daily.slice(index, index + 6);
    weeks.push({
      label: formatDateLabel(entries[0].key),
      revenueCents: entries.reduce((sum, entry) => sum + entry.revenueCents, 0),
    });
  }
  return weeks;
}

export default function RevenueChart({ revenueByDay = [], range, loading, unavailable }) {
  const buckets = loading ? [] : buildBuckets(revenueByDay, range);
  const maxRevenue = Math.max(...buckets.map((bucket) => bucket.revenueCents), 0);
  const hasRevenue = revenueByDay.some((entry) => Number(entry.revenueCents) > 0);
  const peakRevenue = maxRevenue
    ? formatCurrency(maxRevenue)
    : formatCurrency(0);

  return (
    <section
      id="revenue-chart"
      aria-labelledby="revenue-chart-heading"
      className="flex flex-col justify-between gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:col-span-8 lg:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-light-outline-variant pb-4 sm:flex-row sm:items-center">
        <div>
          <span className="mb-1 block font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Performance
          </span>
          <h2 id="revenue-chart-heading" className="font-headline text-headline-sm text-light-on-surface">
            Revenue by Period
          </h2>
        </div>
        <span className="font-mono text-mono-sm tabular-nums text-olive">
          {loading ? "LOADING REVENUE" : unavailable ? "REVENUE UNAVAILABLE" : `PEAK PERIOD: ${peakRevenue}`}
        </span>
      </div>

      {buckets.length && hasRevenue ? (
        <div
          role="img"
          aria-label={`Revenue chart for ${range}`}
          className="grid h-56 items-end gap-3 pt-4 sm:gap-5"
          style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}
        >
        {buckets.map((item) => (
          <div
            key={item.label}
            className="flex h-full flex-col items-center justify-end gap-2"
          >
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
              {formatCurrency(item.revenueCents)}
            </span>
            <div
              className={`w-full ${item.revenueCents === maxRevenue && maxRevenue > 0 ? "bg-light-primary" : "bg-olive"}`}
              style={{ height: `${maxRevenue ? Math.max(4, (item.revenueCents / maxRevenue) * 100) : 0}%` }}
              aria-hidden="true"
            />
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {item.label}
            </span>
          </div>
        ))}
        </div>
      ) : (
        <p className="flex h-56 items-center justify-center font-body text-body-md text-light-on-surface-variant" role="status">
          {loading
            ? "Loading revenue..."
            : unavailable
              ? "Revenue data is unavailable."
              : "No revenue recorded in this period."}
        </p>
      )}
    </section>
  );
}
