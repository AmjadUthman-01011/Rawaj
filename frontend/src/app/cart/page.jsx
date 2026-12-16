"use client";

import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import CartItemsList from "../../components/cart/CartItemsList";
import OrderSummary from "../../components/cart/OrderSummary";
import CartRecommendations from "../../components/cart/CartRecommendations";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const {
    items,
    count,
    subtotal,
    loading,
    mutating,
    error,
    removeItem,
    setQuantity,
  } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <Header bagActive />
      <main className="flex-1">
        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-8 pb-8 border-b border-light-outline-variant">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              <li>
                <Link href="/" className="hover:text-light-on-surface transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-light-on-surface">
                Shopping Bag
              </li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-baseline gap-4">
              <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface">
                Shopping Bag
              </h1>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {count} {count === 1 ? "PIECE" : "PIECES"}
              </span>
            </div>
            <Link
              href="/shop"
              className="font-label text-label-lg uppercase tracking-widest text-light-on-surface border-b border-light-primary pb-0.5 hover:text-olive hover:border-olive transition-colors self-start sm:self-auto"
            >
              Continue Shopping
            </Link>
          </div>
        </section>

        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-10 lg:py-14">
          {error && (
            <p className="mb-6 border border-error px-4 py-3 text-error" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <p role="status" className="py-12 text-center">Loading your cart...</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <CartItemsList
                items={items}
                onRemove={removeItem}
                onQuantityChange={setQuantity}
                disabled={mutating}
              />
              {items.length > 0 && (
                <OrderSummary subtotal={subtotal} />
              )}
            </div>
          )}
        </section>

        <CartRecommendations items={items} />
      </main>
      <Footer />
    </div>
  );
}
