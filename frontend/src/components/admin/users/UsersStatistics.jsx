function StatCard({ label, value, detail, icon, tone = "olive" }) {
  const toneClass = tone === "sand"
    ? "bg-sand-light text-on-sand-light"
    : "bg-olive-tint text-on-olive-tint";

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          {label}
        </span>
        <span className="material-symbols-outlined text-olive text-title-md" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-headline-lg-mobile lg:text-headline-lg text-light-on-surface tabular-nums">
          {Number(value || 0).toLocaleString()}
        </span>
        <span className={`font-mono text-mono-sm px-2 py-0.5 tabular-nums ${toneClass}`}>
          LIVE
        </span>
      </div>
      <span className="font-body text-body-md text-light-on-surface-variant">{detail}</span>
    </article>
  );
}

export default function UsersStatistics({ stats }) {
  return (
    <section aria-label="Users Statistics" className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
      <StatCard
        label="Total Users"
        value={stats.totalUsers}
        detail={`${Number(stats.newThisMonth || 0).toLocaleString()} new signups this month`}
        icon="group"
      />
      <StatCard
        label="Active Admins"
        value={stats.activeAdmins}
        detail="Accounts with administrator access"
        icon="admin_panel_settings"
        tone="sand"
      />
    </section>
  );
}
