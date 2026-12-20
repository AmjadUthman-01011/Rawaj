"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../context/AuthContext";
import { getAllMyOrders } from "../../api/orders";
import { getErrorMessage } from "../../api/errors";
import Header from "../Header";
import Footer from "../Footer";
import OrdersPageHeading from "./OrdersPageHeading";
import OrdersFilters from "./OrdersFilters";
import OrderCard from "./OrderCard";

function matchesStatus(order, filter) {
  if (filter === "all") return true;
  if (filter === "in_progress") return ["pending", "confirmed", "shipped"].includes(order.status);
  return order.status === filter;
}

function EmptyOrdersState({ hasOrders, onReset }) {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4">
      <span className="material-symbols-outlined text-light-on-surface-variant text-headline-lg" aria-hidden="true">
        receipt_long
      </span>
      <h2 className="font-headline text-headline-sm text-light-on-surface">
        {hasOrders ? "No matching orders" : "No orders yet"}
      </h2>
      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
        {hasOrders
          ? "There are no orders matching your current filter or search query."
          : "Your order history will appear here once you have placed an order."}
      </p>
      {hasOrders ? (
        <button
          type="button"
          onClick={onReset}
          className="px-6 py-3 bg-light-primary text-light-on-primary hover:bg-olive font-label text-label-lg uppercase tracking-widest transition-colors"
        >
          View All Orders
        </button>
      ) : (
        <Link
          href="/shop"
          className="px-6 py-3 bg-light-primary text-light-on-primary hover:bg-olive font-label text-label-lg uppercase tracking-widest transition-colors"
        >
          Explore the Collection
        </Link>
      )}
    </div>
  );
}

export default function MyOrdersPageClient() {
  const { role, loading: authLoading, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (authLoading) return undefined;
    if (role !== "user" && role !== "admin") {
      return undefined;
    }

    let active = true;

    getAllMyOrders()
      .then((response) => {
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load your orders.");
        }
        if (active) {
          setOrders(response.data);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Unable to load your orders."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, role]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (!matchesStatus(order, status)) return false;
      if (!query) return true;
      const searchableText = [
        order.orderNumber,
        ...(order.items || []).flatMap((item) => [
          item.name,
          item.variant?.color,
          item.variant?.size,
        ]),
      ].filter(Boolean).join(" ").toLowerCase();
      return searchableText.includes(query);
    });
  }, [orders, search, status]);

  function resetFilters() {
    setStatus("all");
    setSearch("");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header activeIndex={4} />
      <main className="flex-1">
        <OrdersPageHeading user={user} orderCount={filteredOrders.length} />
        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-10 lg:py-12 flex flex-col gap-8">
          {authLoading ? (
            <p className="py-12 text-center font-body text-body-md text-light-on-surface-variant" role="status">
              Checking your account...
            </p>
          ) : role !== "user" && role !== "admin" ? (
            <div className="border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Sign in to view your orders</h2>
              <p className="mt-3 font-body text-body-md text-light-on-surface-variant">
                Your order history is available after you sign in.
              </p>
              <Link
                href="/sign-in"
                className="mt-6 inline-block bg-light-primary px-6 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-primary hover:bg-olive"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <p className="border border-error px-4 py-3 text-error" role="alert">
                  {error}
                </p>
              )}
              <OrdersFilters
                status={status}
                search={search}
                onStatusChange={setStatus}
                onSearchChange={setSearch}
              />
              {loading ? (
                <p className="py-12 text-center font-body text-body-md text-light-on-surface-variant" role="status">
                  Loading your orders...
                </p>
              ) : error ? null : filteredOrders.length > 0 ? (
                <div className="flex flex-col gap-6">
                  {filteredOrders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              ) : (
                <EmptyOrdersState hasOrders={orders.length > 0} onReset={resetFilters} />
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
