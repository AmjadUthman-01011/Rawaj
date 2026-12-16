import { categoryMix } from "./dashboardData";

const lowStockItems = [
  { name: "Double-Faced Overcoat (L)", quantity: "2 LEFT" },
  { name: "Linen Overshirt (Sand M)", quantity: "4 LEFT" },
];

export default function CategoryMixPanel() {
  return (
    <section
      id="categories-stats"
      aria-labelledby="category-mix-heading"
      className="flex flex-col justify-between gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:col-span-4"
    >
      <div>
        <h2 id="category-mix-heading" className="mb-4 font-headline text-headline-sm text-light-on-surface">
          Category Mix
        </h2>
        <div className="flex flex-col gap-4">
          {categoryMix.map((category) => (
            <div key={category.name} className="flex flex-col gap-1.5">
              <div className="flex justify-between font-body text-body-md">
                <span>{category.name}</span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {category.share}%
                </span>
              </div>
              <div
                className="h-1.5 w-full bg-light-surface-container"
                role="progressbar"
                aria-label={`${category.name} share`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={category.share}
              >
                <div
                  className={`h-full ${category.color}`}
                  style={{ width: `${category.share}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5">
        <span className="font-label text-label-sm uppercase tracking-widest text-error">
          Low Stock Alerts
        </span>
        {lowStockItems.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2 bg-light-surface-container-low px-3.5 py-2.5"
          >
            <span className="font-body text-body-md text-light-on-surface">
              {item.name}
            </span>
            <span className="shrink-0 font-mono text-mono-sm tabular-nums text-error">
              {item.quantity}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
