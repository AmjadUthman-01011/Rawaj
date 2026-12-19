function StatCard({ label, value, detail, icon, tone = "olive" }) {
  const toneClass = tone === "error"
    ? "bg-error text-on-error"
    : tone === "sand"
      ? "bg-sand-light text-on-sand-light"
      : "bg-olive-tint text-on-olive-tint";

  return (
    <article className="flex flex-col justify-between gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          {label}
        </span>
        <span className="material-symbols-outlined text-olive text-title-md" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 font-mono text-headline-lg-mobile tabular-nums text-light-on-surface lg:text-headline-lg">
          {Number(value || 0).toLocaleString()}
        </span>
        <span className={`shrink-0 px-2 py-0.5 font-mono text-mono-sm tabular-nums ${toneClass}`}>
          LIVE
        </span>
      </div>
      <span className="font-body text-body-md text-light-on-surface-variant">{detail}</span>
    </article>
  );
}

export default function ProductsStatistics({ total, lowStock, outOfStock, pageCount }) {
  return (
    <section aria-label="Products statistics" className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-3">
      <StatCard
        label="Total Products"
        value={total}
        detail="Active products in the catalog"
        icon="inventory_2"
      />
      <StatCard
        label="Low Stock"
        value={lowStock}
        detail={`Below 10 units on this page (${pageCount} products)`}
        icon="warning"
        tone="sand"
      />
      <StatCard
        label="Out of Stock"
        value={outOfStock}
        detail={`Awaiting replenishment on this page (${pageCount} products)`}
        icon="production_quantity_limits"
        tone="error"
      />
    </section>
  );
}
