import Image from "next/image";

export default function CartItem({ item, onRemove, onQuantityChange, disabled }) {
  const imagePath = item.product?.images?.[0];
  const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "")
    .replace(/\/api\/?$/, "")
    .replace(/\/+$/, "");
  const image = imagePath
    ? /^https?:\/\//i.test(imagePath)
      ? imagePath
      : `${apiOrigin}/${imagePath.replace(/^\/+/, "")}`
    : "/file.svg";
  const details = [item.variant?.color, item.variant?.size && `Size ${item.variant.size}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="py-6 flex gap-5 sm:gap-6 items-start">
      <div className="w-24 sm:w-28 aspect-[3/4] bg-light-surface-container-low shrink-0 overflow-hidden">
        <Image
          loading="lazy"
          src={image}
          alt={item.product?.name || "Product"}
          width={560}
          height={750}
          unoptimized
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="flex-1 flex flex-col sm:flex-row sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-body text-title-md text-light-on-surface">
            {item.product?.name || "Unavailable product"}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {details || "Standard"}
          </p>
          {!item.isAvailable && (
            <p className="font-body text-body-md text-error" role="status">
              This item is unavailable or no longer in stock.
            </p>
          )}
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            disabled={disabled}
            className="self-start mt-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-error border-b border-light-outline-variant hover:border-error transition-colors"
          >
            Remove
          </button>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-4">
          <span className="font-mono text-title-md text-light-on-surface tabular-nums">
            ${Number(item.unitPrice).toFixed(2)}
          </span>
          <div className="inline-flex items-center border border-light-outline-variant bg-light-surface-container-lowest">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQuantityChange(item.id, item.quantity - 1)}
              disabled={disabled}
              className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                remove
              </span>
            </button>
            <span className="w-9 text-center font-mono text-mono-sm text-light-on-surface tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQuantityChange(item.id, item.quantity + 1)}
              disabled={disabled || item.quantity >= 99}
              className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
