const cards = [
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: "receipt_long",
    badge: "ORDERS",
    description: "Card and COD settlements",
  },
  {
    key: "pendingOrders",
    label: "Pending Orders",
    icon: "hourglass_top",
    badge: "PENDING",
    description: "Awaiting warehouse dispatch",
  },
  {
    key: "unpaidCodOrders",
    label: "Unpaid (COD)",
    icon: "payments",
    badge: "UNPAID",
    description: "Collected upon courier delivery",
  },
];

export default function OrdersStatistics({ stats }) {
  return (
    <section aria-label="Orders Statistics" className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-3">
      {cards.map((card, index) => (
        <article key={card.key} className="flex flex-col justify-between gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              {card.label}
            </span>
            <span className="material-symbols-outlined text-title-md text-olive" aria-hidden="true">
              {card.icon}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 font-mono text-headline-lg-mobile tabular-nums text-light-on-surface lg:text-headline-lg">
              {Number(stats[card.key] || 0).toLocaleString()}
            </span>
            <span className={`shrink-0 px-2 py-0.5 font-mono text-mono-sm tabular-nums ${
              index === 0
                ? "bg-olive-tint text-olive"
                : "bg-sand-light text-on-sand-light"
            }`}>
              {card.badge}
            </span>
          </div>
          <span className="font-body text-body-md text-light-on-surface-variant">
            {card.description}
          </span>
        </article>
      ))}
    </section>
  );
}
