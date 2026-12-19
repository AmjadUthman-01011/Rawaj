export default function CategoryMixPanel({ categoryMix, lowStockItems, loading, unavailable }) {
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
                  {category.share}% · {category.count} products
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
          {!loading && categoryMix.length === 0 && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {unavailable ? "Category data is unavailable." : "No active products to report by category."}
            </p>
          )}
          {loading && (
            <p className="font-body text-body-md text-light-on-surface-variant" role="status">
              Loading category mix...
            </p>
          )}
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
              {item.stock} LEFT
            </span>
          </div>
        ))}
        {!loading && lowStockItems.length === 0 && (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {unavailable ? "Inventory data is unavailable." : "No active low-stock products."}
          </p>
        )}
      </div>
    </section>
  );
}
