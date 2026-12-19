"use client";

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const inputClass =
  "w-full border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0";

export default function ProductVariantsPanel({
  variants,
  onAdd,
  onChange,
  onRemove,
}) {
  return (
    <section className="flex flex-col gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Variants</h2>
        <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
          {variants.length} {variants.length === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>

      {variants.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-light-outline-variant px-4 py-8 text-center">
          <span className="material-symbols-outlined text-headline-sm text-light-on-surface-variant" aria-hidden="true">
            style
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant">
            No variants configured for this product.
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="border border-light-primary px-5 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:bg-light-primary hover:text-light-on-primary"
          >
            Add Variant
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant">
                {["Size", "Color", "Stock", "Price ($)", "Active", "Action"].map((heading) => (
                  <th key={heading} scope="col" className="px-3 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {variants.map((variant, index) => (
                <tr key={variant._id || `variant-${index}`}>
                  <td className="py-3 pr-2">
                    <label className="sr-only" htmlFor={`variant-size-${index}`}>Variant {index + 1} size</label>
                    <select
                      id={`variant-size-${index}`}
                      value={variant.size || "M"}
                      onChange={(event) => onChange(index, "size", event.target.value)}
                      className={inputClass}
                    >
                      {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                    </select>
                  </td>
                  <td className="px-2 py-3">
                    <label className="sr-only" htmlFor={`variant-color-${index}`}>Variant {index + 1} color</label>
                    <input
                      id={`variant-color-${index}`}
                      type="text"
                      required
                      value={variant.color || ""}
                      onChange={(event) => onChange(index, "color", event.target.value)}
                      placeholder="Color"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <label className="sr-only" htmlFor={`variant-stock-${index}`}>Variant {index + 1} stock</label>
                    <input
                      id={`variant-stock-${index}`}
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={variant.stock ?? 0}
                      onChange={(event) => onChange(index, "stock", event.target.value)}
                      className={`${inputClass} font-mono text-mono-sm`}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <label className="sr-only" htmlFor={`variant-price-${index}`}>Variant {index + 1} price</label>
                    <input
                      id={`variant-price-${index}`}
                      type="number"
                      min="0"
                      step="0.01"
                      value={variant.price ?? ""}
                      onChange={(event) => onChange(index, "price", event.target.value)}
                      placeholder="Default"
                      className={`${inputClass} font-mono text-mono-sm`}
                    />
                  </td>
                  <td className="px-2 py-3 text-center">
                    <label className="sr-only" htmlFor={`variant-active-${index}`}>Variant {index + 1} active</label>
                    <input
                      id={`variant-active-${index}`}
                      type="checkbox"
                      checked={variant.isActive !== false}
                      onChange={(event) => onChange(index, "isActive", event.target.checked)}
                      className="rounded-none border-light-outline text-light-primary focus:ring-light-primary"
                    />
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      className="font-label text-label-sm uppercase tracking-widest text-error hover:border-b hover:border-error"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {variants.length > 0 && (
        <button
          type="button"
          onClick={onAdd}
          className="self-start border border-light-primary px-5 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:bg-light-primary hover:text-light-on-primary"
        >
          Add Variant
        </button>
      )}
    </section>
  );
}
