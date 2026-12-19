"use client";

import Link from "next/link";
import RoleGate from "./RoleGate";

function AdminAccessFallback() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-light-surface px-6 text-center text-light-on-surface">
      <span className="material-symbols-outlined text-headline-sm text-olive" aria-hidden="true">
        admin_panel_settings
      </span>
      <h1 className="font-display text-headline-sm">Admin access required</h1>
      <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
        Sign in with an administrator account to open this page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/sign-in"
          className="bg-light-primary px-5 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary hover:bg-olive"
        >
          Sign in
        </Link>
        <Link
          href="/"
          className="border-b border-light-primary pb-1 font-label text-label-sm uppercase tracking-widest"
        >
          Return to storefront
        </Link>
      </div>
    </main>
  );
}

export default function AdminRouteGate({ children }) {
  return (
    <RoleGate
      allow={["admin"]}
      fallback={<AdminAccessFallback />}
    >
      {children}
    </RoleGate>
  );
}
