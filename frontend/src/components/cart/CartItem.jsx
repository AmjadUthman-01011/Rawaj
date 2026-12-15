import Image from "next/image";

export default function CartItem({ item }) {
  return (
    <article className="py-6 flex gap-5 sm:gap-6 items-start">
      <div className="w-24 sm:w-28 aspect-[3/4] bg-light-surface-container-low shrink-0 overflow-hidden">
        <Image
          src={item.image}
          alt={item.alt}
          width={560}
          height={750}
          unoptimized
          className="w-full h-full object-cover object-center"
        />
      </div>

      <div className="flex-1 flex flex-col sm:flex-row sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {item.sku}
          </span>
          <h2 className="font-body text-title-md text-light-on-surface">
            {item.name}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {item.details}
          </p>
          <button
            type="button"
            className="self-start mt-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-error border-b border-light-outline-variant hover:border-error transition-colors"
          >
            Remove
          </button>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-4">
          <span className="font-mono text-title-md text-light-on-surface tabular-nums">
            ${item.price}
          </span>
          <div className="inline-flex items-center border border-light-outline-variant bg-light-surface-container-lowest">
            <button
              type="button"
              aria-label="Decrease quantity"
              className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                remove
              </span>
            </button>
            <span className="w-9 text-center font-mono text-mono-sm text-light-on-surface tabular-nums">
              1
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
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
