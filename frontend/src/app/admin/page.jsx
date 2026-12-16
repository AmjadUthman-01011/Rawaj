"use client";

import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import RoleGate from "../../components/auth/RoleGate";
import { useAuth } from "../../context/AuthContext";

function AdminHome() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-16 lg:px-10">
        <p className="font-label text-label-sm uppercase tracking-widest text-olive">
          Administration
        </p>
        <h1 className="mt-3 font-display text-display-md-mobile text-light-on-surface lg:text-display-md">
          Welcome, {user?.name}
        </h1>
        <p className="mt-5 max-w-2xl font-body text-body-md text-light-on-surface-variant">
          Your administrator session is active. Catalog changes are available
          through the protected admin API.
        </p>
        <Link href="/shop" className="mt-8 inline-block underline">
          View the storefront
        </Link>
      </main>
      <Footer />
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGate
      allow={["admin"]}
      fallback={
        <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6">
          <h1 className="font-display text-headline-sm">Admin access required</h1>
          <Link href="/sign-in" className="underline">Sign in with an admin account</Link>
        </main>
      }
    >
      <AdminHome />
    </RoleGate>
  );
}
