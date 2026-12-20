const filters = [
  { value: "all", label: "All Orders" },
  { value: "in_progress", label: "In Progress" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrdersFilters({ status, search, onStatusChange, onSearchChange }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-light-outline-variant pb-6">
      <div className="flex flex-wrap items-center gap-2" aria-label="Filter orders by status">
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            aria-pressed={status === filter.value}
            onClick={() => onStatusChange(filter.value)}
            className={`px-4 py-2 font-label text-label-sm uppercase tracking-widest transition-colors ${
              status === filter.value
                ? "bg-light-primary text-light-on-primary"
                : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="relative w-full lg:w-80 flex items-center">
        <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          aria-label="Search order number or item"
          placeholder="Search order number or garment..."
          className="w-full min-w-0 bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
        />
      </div>
    </div>
  );
}
