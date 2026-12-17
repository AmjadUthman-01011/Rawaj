"use client";

import { useState } from "react";

const filters = [
  { value: "all", label: "All Users" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";
}

function formatMonth(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
}

function formatMoney(cents) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(cents || 0) / 100);
}

function UserRow({ user, busy, isSelf, onToggleStatus, onRemove }) {
  const activeClasses = user.isActive
    ? "bg-olive-tint text-on-olive-tint"
    : "bg-sand-light text-on-sand-light";

  return (
    <tr>
      <td className="py-4 pr-4">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-mono text-mono-sm shrink-0 ${user.role === "admin" ? "bg-olive text-on-olive" : "bg-light-surface-container text-light-on-surface"}`} aria-hidden="true">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-body text-body-md text-light-on-surface">{user.name}</p>
            <p className="truncate font-mono text-mono-sm text-light-on-surface-variant">{user.email}</p>
            {user.role === "admin" && (
              <span className="font-label text-label-sm uppercase tracking-widest text-olive">Administrator</span>
            )}
          </div>
        </div>
      </td>
      <td className="py-4 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{user.orderCount || 0}</td>
      <td className="py-4 px-4 whitespace-nowrap font-mono text-mono-sm text-light-on-surface tabular-nums">{formatMoney(user.totalSpentCents)}</td>
      <td className="py-4 px-4">
        <span className={`inline-block px-2.5 py-1 font-label text-label-sm uppercase tracking-widest ${activeClasses}`}>
          {user.isActive ? "Active" : "Suspended"}
        </span>
      </td>
      <td className="py-4 px-4 whitespace-nowrap font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{formatMonth(user.createdAt)}</td>
      <td className="py-4 pl-4 text-right">
        <div className="inline-flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleStatus(user)}
            disabled={busy || isSelf}
            title={isSelf ? "You cannot suspend your own account" : undefined}
            className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface border-b border-light-outline-variant disabled:cursor-not-allowed disabled:opacity-40"
          >
            {user.isActive ? "Suspend" : "Activate"}
          </button>
          <button
            type="button"
            onClick={() => onRemove(user)}
            disabled={busy || isSelf}
            title={isSelf ? "You cannot remove your own account" : undefined}
            className="font-label text-label-sm uppercase tracking-widest text-error hover:border-b hover:border-error disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function UsersDirectory({
  users,
  status,
  search,
  pagination,
  loading,
  busyUserId,
  currentUserId,
  onStatusChange,
  onSearchChange,
  onPageChange,
  onToggleStatus,
  onRemove,
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-wrap items-center gap-2" aria-label="Filter users by status">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => onStatusChange(filter.value)}
              className={`px-3.5 py-2 font-label text-label-sm uppercase tracking-widest ${
                status === filter.value
                  ? "bg-light-primary text-light-on-primary"
                  : "bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72 flex items-center">
          <span className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-title-md" aria-hidden="true">search</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setSearchOpen(false)}
            aria-label="Search users by name or email"
            placeholder="Search name or email..."
            className="w-full bg-light-surface border border-light-outline-variant pl-10 pr-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-0 focus:outline-none"
          />
          {searchOpen && search && (
            <button
              type="button"
              aria-label="Clear user search"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSearchChange("")}
              className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant">
              {["User", "Orders", "Total Spent", "Status", "Joined", "Actions"].map((heading) => (
                <th key={heading} scope="col" className="py-3 px-4 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant first:pl-0 last:pr-0">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                busy={busyUserId === user.id}
                isSelf={String(currentUserId) === String(user.id)}
                onToggleStatus={onToggleStatus}
                onRemove={onRemove}
              />
            ))}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  No users match your search.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={6} role="status" className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  Loading users...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-light-outline-variant pt-4">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {pagination.totalUsers || 0} users · Page {pagination.currentPage || 1} of {Math.max(pagination.totalPages || 1, 1)}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage || loading}
            onClick={() => onPageChange(pagination.currentPage - 1)}
            className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => onPageChange(pagination.currentPage + 1)}
            className="border border-light-outline-variant px-3.5 py-2 font-label text-label-sm uppercase tracking-widest disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
