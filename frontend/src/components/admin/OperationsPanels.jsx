import { catalogHighlights, directoryMembers } from "./dashboardData";

function SectionHeading({ eyebrow, title, headingId, actionLabel, actionDisabled }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
      <div>
        <span className="mb-1 block font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          {eyebrow}
        </span>
        <h2 id={headingId} className="font-headline text-headline-sm text-light-on-surface">
          {title}
        </h2>
      </div>
      {actionLabel && (
        <button
          type="button"
          disabled={actionDisabled}
          title={actionDisabled ? "This operation is not connected yet" : undefined}
          className="shrink-0 border border-light-primary px-3.5 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-200 hover:bg-light-primary hover:text-light-on-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

function OperationRows({ items }) {
  return (
    <div className="divide-y divide-light-outline-variant">
      {items.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-4 py-3.5">
          <div className="min-w-0">
            <p className="truncate font-body text-body-md text-light-on-surface">
              {item.name}
            </p>
            <p className="truncate font-mono text-mono-sm text-light-on-surface-variant">
              {item.detail}
            </p>
          </div>
          <span className={`shrink-0 px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${item.badgeStyle}`}>
            {item.badge}
          </span>
        </div>
      ))}
    </div>
  );
}

export function UserOperations() {
  return (
    <section
      id="users-ops"
      aria-labelledby="users-operations-heading"
      className="flex flex-col justify-between gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8"
    >
      <SectionHeading
        eyebrow="Directory"
        title="Users Operations"
        headingId="users-operations-heading"
        actionLabel="+ Add User"
        actionDisabled
      />
      <OperationRows items={directoryMembers} />
    </section>
  );
}

export function ProductOperations() {
  return (
    <section
      id="products-ops"
      aria-labelledby="products-operations-heading"
      className="flex flex-col justify-between gap-6 border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8"
    >
      <SectionHeading
        eyebrow="Catalog"
        title="Products Operations"
        headingId="products-operations-heading"
        actionLabel="+ Add Product"
        actionDisabled
      />
      <OperationRows items={catalogHighlights} />
    </section>
  );
}
