import Link from "next/link";

export default function AuthHeader() {
  return (
    <header className="bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <Link
          href="/"
          className="font-display text-headline-sm tracking-widest text-light-on-surface uppercase"
        >
          RAWAJ
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Store</span>
        </Link>
      </div>
    </header>
  );
}
