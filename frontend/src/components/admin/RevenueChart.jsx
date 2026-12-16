import { revenueWeeks } from "./dashboardData";

export default function RevenueChart() {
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
            Weekly Revenue Pace
          </h2>
        </div>
        <span className="font-mono text-mono-sm tabular-nums text-olive">
          PEAK WEEK: $24,180
        </span>
      </div>

      <div
        role="img"
        aria-label="Weekly revenue bars: 14, 16, 15, 19, 18, 21, 20, and 24 thousand dollars"
        className="grid h-56 grid-cols-8 items-end gap-3 pt-4 sm:gap-5"
      >
        {revenueWeeks.map((item) => (
          <div
            key={item.week}
            className="flex h-full flex-col items-center justify-end gap-2"
          >
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
              {item.value}
            </span>
            <div
              className={`w-full ${item.color}`}
              style={{ height: `${item.height}%` }}
              aria-hidden="true"
            />
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              {item.week}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
