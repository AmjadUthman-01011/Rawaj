import Image from "next/image";

function getImageUrl(path) {
  if (!path) return "/file.svg";
  if (/^https?:\/\//i.test(path)) return path;
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");
  return `${apiOrigin}/${path.replace(/^\/+/, "")}`;
}

export default function CheckoutOrderSummary({ items, subtotal, disabled, submitting }) {
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-4">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Order Summary</h2>
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {itemCount} {itemCount === 1 ? "PIECE" : "PIECES"}
        </span>
      </div>

      <ul className="divide-y divide-light-outline-variant">
        {items.map((item) => (
          <li key={item.id} className="py-3.5 flex items-center gap-4">
            <div className="w-16 aspect-[3/4] bg-light-surface-container-low shrink-0 overflow-hidden">
              <Image
                src={getImageUrl(item.product?.images?.[0])}
                alt={item.product?.name || "Product"}
                width={160}
                height={214}
                unoptimized
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <h3 className="font-body text-body-md text-light-on-surface truncate">{item.product?.name || "Unavailable product"}</h3>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {[item.variant?.color, item.variant?.size && `Size ${item.variant.size}`, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums shrink-0">
              ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <div className="border-t border-light-outline-variant pt-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">${Number(subtotal).toFixed(2)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">Delivery</span>
          <span className="font-mono text-mono-sm text-olive">Complimentary</span>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Any applicable taxes or final charges will be confirmed with your order.
        </p>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest hover:bg-olive transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Placing Order..." : "Place Order · Cash on Delivery"}
      </button>

      <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">verified_user</span>
          <span className="font-body text-body-md text-light-on-surface-variant">Complimentary 30-day returns</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">eco</span>
          <span className="font-body text-body-md text-light-on-surface-variant">Carbon-neutral garment packaging</span>
        </div>
      </div>
    </aside>
  );
}
