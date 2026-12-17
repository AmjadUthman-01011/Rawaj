"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../api/errors";

const navigation = [
  { label: "Overview", href: "/admin", icon: "dashboard", activeKey: "overview" },
  { label: "Users", href: "/admin/users", icon: "group", activeKey: "users" },
  { label: "Products", href: "/admin#products-ops", icon: "inventory_2", activeKey: "products" },
  { label: "Categories", href: "/admin#categories-stats", icon: "category", activeKey: "categories" },
  { label: "Orders", href: "/admin#recent-orders", icon: "receipt_long", activeKey: "orders" },
];

function getInitials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "AD";
}

export default function AdminSidebar({ isOpen, onClose, activeKey = "overview" }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      router.push("/sign-in");
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    }
  }

  return (
    <aside
      aria-label="Admin sidebar"
      className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between border-r border-light-on-surface-variant/30 bg-charcoal-black text-light-on-primary transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="flex flex-col gap-8 p-6">
        <div className="flex items-center justify-between border-b border-light-on-surface-variant/30 pb-5">
          <div>
            <Link
              href="/"
              onClick={onClose}
              className="block font-display text-headline-sm uppercase tracking-widest text-light-on-primary"
            >
              RAWAJ
            </Link>
            <span className="font-mono text-mono-sm uppercase tracking-widest text-sand">
              Atelier Admin
            </span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="text-light-on-primary lg:hidden"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex flex-col gap-1.5">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={activeKey === item.activeKey ? "page" : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 font-label text-label-lg tracking-wide transition-colors duration-200 ${
                activeKey === item.activeKey
                  ? "bg-olive text-on-olive"
                  : "text-sand hover:text-light-on-primary"
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t border-light-on-surface-variant/30 p-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-sand transition-colors duration-200 hover:text-light-on-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            open_in_new
          </span>
          <span>Live Storefront</span>
        </Link>
        <div className="flex items-center gap-3 pt-2">
          <div
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-olive font-mono text-mono-sm text-on-olive"
          >
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-body text-body-md text-light-on-primary">
              {user?.name || "Administrator"}
            </p>
            <p className="font-mono text-mono-sm capitalize text-sand">
              {user?.role || "admin"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="self-start font-label text-label-sm uppercase tracking-widest text-sand hover:text-light-on-primary"
        >
          Sign out
        </button>
        {logoutError && (
          <p className="text-sm text-error" role="alert">
            {logoutError}
          </p>
        )}
      </div>
    </aside>
  );
}
