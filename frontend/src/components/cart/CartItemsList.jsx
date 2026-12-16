import CartItem from "./CartItem";

export default function CartItemsList({ items, onRemove, onQuantityChange, disabled }) {
  if (items.length === 0) {
    return (
      <div className="lg:col-span-8 border-y border-light-outline-variant py-12 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Your shopping bag is empty.
        </p>
      </div>
    );
  }

  return (
    <div className="lg:col-span-8 flex flex-col gap-6">
      <div className="bg-olive-tint/60 border border-olive/30 px-5 py-3.5 flex items-center gap-3">
        <span className="material-symbols-outlined text-olive text-title-md" aria-hidden="true">
          local_shipping
        </span>
        <p className="font-body text-body-md text-on-olive-tint">
          Cart prices and availability are checked against the current catalog.
        </p>
      </div>

      <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
        {items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onRemove={onRemove}
            onQuantityChange={onQuantityChange}
            disabled={disabled}
          />
        ))}
      </div>
    </div>
  );
}
