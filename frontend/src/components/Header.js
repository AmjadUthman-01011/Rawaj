"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/errors";

export default function Header({activeIndex, bagActive = false }) {
  const { role, logout } = useAuth();
  const { count } = useCart();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      router.push("/");
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    }
  }

  const links = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Collections", "/collections"],
  ["Our Story", "/about"],

  ...(role === "guest" ? [["Sign in", "/sign-in"]] : []),

  ...(role === "user" || role === "admin"
    ? [["My orders", "/account/orders"]]
    : []),

  ...(role === "admin" ? [["Admin", "/admin"]] : []),
  ];

  return (<>
  <div className="bg-charcoal-black text-light-on-primary py-2.5 px-4 text-center">
  <p className="font-label text-label-sm uppercase tracking-widest">
  Discover your everyday style — New Collection Available
  </p>
  </div>
  <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
  <div className="max-w-[1360px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-6">
  <div className="flex items-center gap-4">
  <button type="button" aria-label="Toggle navigation menu" aria-expanded={mobileOpen} 
  onClick={() => setMobileOpen(!mobileOpen)} 
  className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-light-on-surface hover:text-olive">
  <span className="material-symbols-outlined text-title-md">
  menu
  </span>
  </button>
  <Link href="/" className="font-display text-headline-sm tracking-widest text-light-on-surface uppercase">
    RAWAJ
    </Link>
    </div>
    <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-10">
      {links.map(([label, href], index) => 
      <Link key={label} href={href} className={`font-label text-label-lg uppercase tracking-widest ${index === activeIndex ? "text-light-on-surface border-b border-light-primary pb-0.5" : "text-light-on-surface-variant hover:text-light-on-surface"}`}>
        {label}</Link>)}
      {(role === "user" || role === "admin") && (
        <button type="button" onClick={handleLogout} className="font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface">
          Sign out
        </button>
      )}
    </nav>
    <div className="flex items-center gap-2">
      <button type="button" 
      onClick={() => setSearchOpen(!searchOpen)} 
      aria-label="Search catalog" className="inline-flex items-center justify-center w-10 h-10 text-light-on-surface hover:text-olive">
        <span className="material-symbols-outlined text-title-md">
          search
        </span>
      </button>
      <Link href="/cart" aria-label="Shopping bag" className={`relative inline-flex items-center justify-center w-10 h-10 ${bagActive ? "text-olive" : "text-light-on-surface hover:text-olive"}`}>
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          shopping_bag
          </span>
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
            {count}
            </span>
            </Link>
          </div>
        </div>{mobileOpen && <nav aria-label="Mobile Navigation" className="lg:hidden border-t border-light-outline-variant bg-light-surface px-6 py-5">
          <div className="flex flex-col gap-4">
            {links.map(([label, href]) => 
            <Link key={label} href={href}
            onClick={() => setMobileOpen(false)} className="font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant">{label}
            </Link>)}
            {(role === "user" || role === "admin") && (
              <button type="button" onClick={handleLogout} className="text-left font-label text-label-lg uppercase tracking-widest text-light-on-surface-variant">
                Sign out
              </button>
            )}
            </div>
            </nav>}{searchOpen && <div className="border-t border-light-outline-variant bg-light-surface-container-lowest px-6 lg:px-10 py-4">
              <div className="max-w-[1360px] mx-auto flex items-center gap-4">
                <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">
                  search</span>
                  <input type="search" placeholder="Search tailored shirts, wool trousers, outerwear..." className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none" />
                  <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="text-light-on-surface-variant hover:text-light-on-surface">
                    <span className="material-symbols-outlined text-title-md">close</span>
                    </button>
                    </div>
                    </div>}
                    {logoutError && <p className="px-6 py-2 text-error" role="alert">{logoutError}</p>}
                    </header>
                  </>
                  )}