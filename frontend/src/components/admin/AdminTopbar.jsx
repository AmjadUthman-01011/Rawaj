const ranges = [
  { value: "30d", label: "30d" },
  { value: "7d", label: "7d" },
  { value: "qtd", label: "QTD" },
];

export default function AdminTopbar({
  dateRange,
  onDateRangeChange,
  onMenuClick,
}) {
  return (
    <header
      id="overview"
      className="sticky top-0 z-30 flex h-20 items-center justify-between gap-2 border-b border-light-outline-variant bg-light-surface px-4 sm:gap-4 sm:px-6 lg:px-10"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          aria-label="Open admin navigation"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-light-outline-variant text-light-on-surface hover:border-light-primary lg:hidden"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            menu
          </span>
        </button>
        <h1 className="truncate font-headline text-headline-sm text-light-on-surface">
          Overview
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <label htmlFor="range-select" className="sr-only">
          Date range
        </label>
        <select
          id="range-select"
          value={dateRange}
          onChange={(event) => onDateRangeChange(event.target.value)}
          className="w-16 border border-light-outline-variant bg-light-surface-container-lowest px-2 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-0 sm:w-auto sm:px-3.5"
        >
          {ranges.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled
          title="Product creation form is not connected yet"
          className="inline-flex shrink-0 items-center gap-1.5 bg-light-primary px-2 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary opacity-60 sm:px-5"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span className="hidden sm:inline">Add Piece</span>
        </button>
      </div>
    </header>
  );
}
