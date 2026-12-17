import Link from "next/link";

export default function CheckoutHeader() {
  return (
    <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          Return to Bag
        </Link>
        <Link href="/" className="font-display text-headline-sm tracking-widest text-light-on-surface uppercase">
          RAWAJ
        </Link>
        <span className="inline-flex items-center gap-2 text-olive">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">lock</span>
          <span className="hidden sm:inline font-label text-label-sm uppercase tracking-widest">Checkout</span>
        </span>
      </div>
    </header>
  );
}
