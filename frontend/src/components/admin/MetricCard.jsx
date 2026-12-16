export default function MetricCard({ label, icon, value, change, detail }) {
  return (
    <article className="flex flex-col justify-between gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          {label}
        </span>
        <span className="material-symbols-outlined text-title-md text-olive" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 font-mono text-headline-lg-mobile tabular-nums text-light-on-surface lg:text-headline-lg">
          {value}
        </span>
        {change && (
          <span className="shrink-0 bg-olive-tint px-2 py-0.5 font-mono text-mono-sm tabular-nums text-olive">
            {change}
          </span>
        )}
      </div>
      <span className="font-body text-body-md text-light-on-surface-variant">
        {detail}
      </span>
    </article>
  );
}
