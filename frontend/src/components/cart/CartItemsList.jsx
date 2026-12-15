import CartItem from "./CartItem";

export default function CartItemsList({ items }) {
  return (
    <div className="lg:col-span-8 flex flex-col gap-6">
      <div className="bg-olive-tint/60 border border-olive/30 px-5 py-3.5 flex items-center gap-3">
        <span className="material-symbols-outlined text-olive text-title-md" aria-hidden="true">
          local_shipping
        </span>
        <p className="font-body text-body-md text-on-olive-tint">
          You have unlocked complimentary express shipping on this order.
        </p>
      </div>

      <div className="divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
        {items.map((item) => (
          <CartItem key={item.sku} item={item} />
        ))}
      </div>
    </div>
  );
}
