"use client";

import { useState } from "react";
import Link from "next/link";
import { createOrder } from "../../api/orders";
import { getErrorMessage } from "../../api/errors";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import CheckoutContactShipping from "../../components/checkout/CheckoutContactShipping";
import CheckoutHeader from "../../components/checkout/CheckoutHeader";
import CheckoutOrderSummary from "../../components/checkout/CheckoutOrderSummary";
import CheckoutPayment from "../../components/checkout/CheckoutPayment";
import OrderConfirmation from "../../components/checkout/OrderConfirmation";


export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, loading, mutating, error: cartError, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (items.some((item) => !item.isAvailable || !item.product?.id)) {
      setError("One or more items are unavailable. Please update your bag before placing the order.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") || "").trim();

    setSubmitting(true);
    try {
      const response = await createOrder({
        customer: {
          email: String(formData.get("email")).trim(),
          fullName,
          phone: String(formData.get("phone")).trim(),
        },
        shippingAddress: {
          line1: String(formData.get("line1")).trim(),
          line2: String(formData.get("line2")).trim(),
          city: String(formData.get("city")).trim(),
          region: String(formData.get("region")).trim(),
          postalCode: String(formData.get("postalCode")).trim(),
          country: String(formData.get("country")).trim(),
        },
        items: items.map((item) => ({
          productId: String(item.product.id),
          size: item.variant?.size || "",
          color: item.variant?.color || "",
          quantity: item.quantity,
        })),
        paymentMethod: "cod",
        notes: String(formData.get("notes")).trim(),
      });

      const createdOrder = response?.data || response;
      setOrder({
        ...createdOrder,
        customerEmail: String(formData.get("email")).trim(),
      });

      try {
        await clear();
      } catch {
        setNotice("Your order was placed, but your bag could not be cleared. Refresh the page before placing another order.");
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, "We couldn't place your order. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  const unavailableItems = items.some((item) => !item.isAvailable);

  return (
    <div className="min-h-screen flex flex-col">
      <CheckoutHeader />
      <main className="flex-1">
        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-8 pb-8 border-b border-light-outline-variant">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">
                Client Order
              </span>
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
                Checkout
              </h1>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Returning client?{" "}
              <Link href="/sign-in" className="text-light-on-surface border-b border-light-primary pb-0.5 hover:text-olive hover:border-olive transition-colors">
                Sign in
              </Link>{" "}
              for saved details.
            </p>
          </div>
        </section>

        {order ? (
          <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-10 lg:py-14">
            <OrderConfirmation order={order} />
            {notice && <p className="mt-4 text-error" role="alert">{notice}</p>}
          </section>
        ) : loading ? (
          <p role="status" className="max-w-[1360px] mx-auto px-6 lg:px-10 py-12 text-center">
            Loading your bag...
          </p>
        ) : cartError && items.length === 0 ? (
          <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-12 text-center">
            <p className="mb-5 text-error" role="alert">{cartError}</p>
            <Link href="/cart" className="border-b border-light-primary pb-1 font-label text-label-sm uppercase tracking-widest">
              Return to bag
            </Link>
          </section>
        ) : items.length === 0 ? (
          <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-16 text-center">
            <h2 className="font-headline text-headline-sm mb-3">Your bag is empty</h2>
            <p className="mb-6 text-light-on-surface-variant">Add something from the collection before checking out.</p>
            <Link href="/shop" className="inline-flex bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-sm uppercase tracking-widest hover:bg-olive transition-colors">
              Explore the collection
            </Link>
          </section>
        ) : (
          <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-10 lg:py-14">
            {error && <p className="mb-6 border border-error px-4 py-3 text-error" role="alert">{error}</p>}
            {cartError && <p className="mb-6 border border-error px-4 py-3 text-error" role="alert">{cartError}</p>}
            {unavailableItems && (
              <p className="mb-6 border border-error px-4 py-3 text-error" role="alert">
                Some bag items are unavailable or out of stock. Return to your bag to update them.
              </p>
            )}
            <form
              id="checkout-form"
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
            >
              <div className="lg:col-span-7 flex flex-col gap-10">
                <CheckoutContactShipping user={user} />
                <CheckoutPayment />
              </div>
              <CheckoutOrderSummary
                items={items}
                subtotal={subtotal}
                disabled={submitting || mutating || unavailableItems}
                submitting={submitting}
              />
            </form>
          </section>
        )}
      </main>
      <footer className="bg-charcoal-black text-light-on-primary py-8 px-6 lg:px-10 mt-auto">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-label text-label-sm uppercase tracking-widest text-sand">
            © 2026 RAWAJ Menswear. All rights reserved.
          </p>
          <Link href="/shop" className="font-label text-label-sm uppercase tracking-widest text-sand hover:text-light-on-primary transition-colors">
            Storefront
          </Link>
        </div>
      </footer>
    </div>
  );
}
