import Link from "next/link";

export default function OrderSummary({ subtotal }) {
  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-6">
      <h2 className="font-headline text-headline-sm text-light-on-surface border-b border-light-outline-variant pb-4">
        Order Summary
      </h2>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="promo-input"
          className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant"
        >
          Promo Code
        </label>
        <div className="flex gap-2">
          <input
            id="promo-input"
            type="text"
            placeholder="Enter code (e.g. RAWAJ10)"
            className="min-w-0 flex-1 bg-light-surface border border-light-outline-variant px-3.5 py-2.5 rounded-none font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
          />
          <button
            type="button"
            className="px-5 py-2.5 border border-light-primary text-light-on-surface font-label text-label-sm uppercase tracking-widest hover:bg-light-primary hover:text-light-on-primary transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Subtotal
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
            ${Number(subtotal).toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Shipping
          </span>
          <span className="font-mono text-mono-sm text-olive tabular-nums">
            Not calculated
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Estimated Tax
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
            —
          </span>
        </div>
      </div>

      <div className="border-t border-light-outline-variant pt-5 flex items-baseline justify-between">
        <span className="font-body text-title-md text-light-on-surface">
          Total
        </span>
        <span className="font-mono text-title-md text-light-on-surface tabular-nums">
          ${Number(subtotal).toFixed(2)}
        </span>
      </div>

      <Link
        href="/checkout"
        className="w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-4 rounded-none font-label text-label-lg uppercase tracking-widest hover:bg-olive transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
      >
        Proceed to Checkout
      </Link>

      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">
            verified_user
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Complimentary 30-day returns
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">
            eco
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Carbon-neutral garment packaging
          </span>
        </div>
      </div>
    </aside>
  );
}
