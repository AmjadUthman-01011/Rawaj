import Link from "next/link";

export default function OrdersPageHeading({ user, orderCount }) {
  const name = user?.name || "Your account";
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-8 pb-8 border-b border-light-outline-variant">
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
          <li>
            <Link href="/" className="hover:text-light-on-surface transition-colors">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-light-on-surface">My Orders</li>
        </ol>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
            My Orders
          </h1>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {String(orderCount).padStart(2, "0")} {orderCount === 1 ? "ORDER" : "ORDERS"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3">
          <div className="w-8 h-8 rounded-full bg-olive text-on-olive flex items-center justify-center font-mono text-mono-sm shrink-0">
            {initials || "U"}
          </div>
          <div className="min-w-0">
            <p className="font-body text-body-md text-light-on-surface">{name}</p>
            {user?.email && (
              <p className="font-mono text-mono-sm text-light-on-surface-variant">{user.email}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
