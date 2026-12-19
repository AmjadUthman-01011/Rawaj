import Link from "next/link";

function SectionHeading({ eyebrow, title, headingId, actionLabel, href }) {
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
      {actionLabel && href && (
        <Link
          href={href}
          className="shrink-0 border border-light-primary px-3.5 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-200 hover:bg-light-primary hover:text-light-on-primary"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

function OperationRows({ items, loading, emptyMessage, unavailable }) {
  if (loading) {
    return <p className="py-4 font-body text-body-md text-light-on-surface-variant" role="status">Loading...</p>;
  }
  if (!items.length) {
    return <p className="py-4 font-body text-body-md text-light-on-surface-variant">{unavailable ? "Dashboard data is unavailable." : emptyMessage}</p>;
  }

  return (
    <div className="divide-y divide-light-outline-variant">
      {items.map((item) => (
        <div key={item.id || item.name} className="flex items-center justify-between gap-4 py-3.5">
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

export function UserOperations({ users, loading, unavailable }) {
  const items = users.map((user) => {
    const active = user.isActive !== false;
    return {
      id: user.id,
      name: user.name,
      detail: `${user.email} · ${user.role}`,
      badge: active ? (user.role === "admin" ? "Admin" : "Active") : "Suspended",
      badgeStyle: active
        ? "bg-olive-tint text-on-olive-tint"
        : "bg-sand-light text-on-sand-light",
    };
  });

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
        actionLabel="Manage Users"
        href="/admin/users"
      />
      <OperationRows items={items} loading={loading} emptyMessage="No users found." unavailable={unavailable} />
    </section>
  );
}

export function ProductOperations({ products, loading, unavailable }) {
  const items = products.map((product) => {
    const stock = Number(product.stock) || 0;
    const badge = stock <= 0 ? "Out of Stock" : stock < 10 ? "Restock" : "Active";
    const badgeStyle = stock <= 0 || stock < 10
      ? "bg-sand-light text-on-sand-light"
      : "bg-olive-tint text-on-olive-tint";
    return {
      id: product.id,
      name: product.name,
      detail: `${product.category} · $${Number(product.price || 0).toFixed(2)} · ${stock} units`,
      badge,
      badgeStyle,
    };
  });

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
        actionLabel="Manage Products"
        href="/admin/products"
      />
      <OperationRows items={items} loading={loading} emptyMessage="No active products found." unavailable={unavailable} />
    </section>
  );
}
