import Link from "next/link";

export default function OrderConfirmation({ order }) {
  const orderNumber = order.orderNumber || order.number || order.id;

  return (
    <div className="bg-olive-tint border border-olive/30 p-6 lg:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex items-start gap-4">
        <span className="material-symbols-outlined text-olive text-headline-sm shrink-0" aria-hidden="true">check_circle</span>
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase tracking-widest text-on-olive-tint">
            {orderNumber ? `Order received · #${orderNumber}` : "Order received"}
          </span>
          <h2 className="font-headline text-headline-sm text-on-olive-tint">Thank you for your order</h2>
          <p className="font-body text-body-md text-on-olive-tint">
            We have received your order for cash on delivery.
            {order.customerEmail ? ` We'll use ${order.customerEmail} for order updates.` : ""}
          </p>
        </div>
      </div>
      <Link
        href="/shop"
        className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-sm uppercase tracking-widest hover:bg-olive transition-colors shrink-0"
      >
        Continue Shopping
      </Link>
    </div>
  );
}
