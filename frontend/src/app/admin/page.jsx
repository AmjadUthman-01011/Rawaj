"use client";

import { useState } from "react";
import Link from "next/link";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminTopbar from "../../components/admin/AdminTopbar";
import CategoryMixPanel from "../../components/admin/CategoryMixPanel";
import DashboardMetrics from "../../components/admin/DashboardMetrics";
import RecentOrders from "../../components/admin/RecentOrders";
import RevenueChart from "../../components/admin/RevenueChart";
import { ProductOperations, UserOperations } from "../../components/admin/OperationsPanels";
import RoleGate from "../../components/auth/RoleGate";

function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dateRange, setDateRange] = useState("30d");

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface lg:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-charcoal-black/50 lg:hidden"
        />
      )}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-8 px-6 py-8 lg:px-10">
          <p className="border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface-variant">
            Dashboard figures are illustrative sample data; reporting APIs are not connected.
          </p>

          <DashboardMetrics dateRange={dateRange} />

          <section
            aria-label="Revenue and inventory analytics"
            className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
          >
            <RevenueChart />
            <CategoryMixPanel />
          </section>

          <RecentOrders />

          <section
            aria-label="Users and product operations"
            className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2"
          >
            <UserOperations />
            <ProductOperations />
          </section>

        </main>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGate
      allow={["admin", "guest"]}
      fallback={
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-headline-sm">Admin access required</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Sign in with an administrator account to open this dashboard.
          </p>
          <Link href="/sign-in" className="border-b border-light-primary pb-1">
            Go to sign in
          </Link>
        </main>
      }
    >
      <AdminDashboard />
    </RoleGate>
  );
}
