"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../../context/AuthContext";
import { getErrorMessage } from "../../../api/errors";
import {
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserStatus,
} from "../../../api/admin";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import CreateUserPanel from "../../../components/admin/users/CreateUserPanel";
import UsersDirectory from "../../../components/admin/users/UsersDirectory";
import UsersStatistics from "../../../components/admin/users/UsersStatistics";
import RoleGate from "../../../components/auth/RoleGate";

const PAGE_SIZE = 10;
const EMPTY_PAGINATION = {
  currentPage: 1,
  totalUsers: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};
const EMPTY_STATS = { totalUsers: 0, activeAdmins: 0, newThisMonth: 0 };

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getAdminUsers({
        page,
        limit: PAGE_SIZE,
        ...(status !== "all" ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error(response?.message || "Unable to load users.");
      }
      setUsers(response.data);
      setPagination(response.pagination || EMPTY_PAGINATION);
      setStats(response.pagination?.stats || EMPTY_STATS);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load users."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers();
    }, search.trim() ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadUsers, search]);

  async function handleCreateUser(payload) {
    setCreating(true);
    setError("");
    setNotice("");
    try {
      const response = await createAdminUser(payload);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to invite this user.");
      }
      setShowCreatePanel(false);
      setPage(1);
      setStatus("all");
      setSearch("");
      setNotice(response.message || "Invitation sent successfully.");
      if (page === 1 && status === "all" && !search) await loadUsers();
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to invite this user."));
      return false;
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(targetUser) {
    setBusyUserId(targetUser.id);
    setError("");
    setNotice("");
    try {
      const response = await updateAdminUserStatus(targetUser.id, !targetUser.isActive);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to update user status.");
      }
      setNotice(response.message || "User status updated.");
      await loadUsers();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update user status."));
    } finally {
      setBusyUserId("");
    }
  }

  async function handleRemove(targetUser) {
    const confirmed = window.confirm(
      `Remove ${targetUser.name}? Users with order history can only be suspended.`
    );
    if (!confirmed) return;

    setBusyUserId(targetUser.id);
    setError("");
    setNotice("");
    try {
      const response = await deleteAdminUser(targetUser.id);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to remove this user.");
      }
      setNotice(response.message || "User removed.");
      if (users.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadUsers();
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to remove this user."));
    } finally {
      setBusyUserId("");
    }
  }

  function changeStatus(nextStatus) {
    setStatus(nextStatus);
    setPage(1);
    setNotice("");
  }

  function changeSearch(nextSearch) {
    setSearch(nextSearch);
    setPage(1);
    setNotice("");
  }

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
        activeKey="users"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              aria-label="Open admin navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-light-outline-variant text-light-on-surface hover:border-light-primary lg:hidden"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
            </button>
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">Users</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowCreatePanel((visible) => !visible)}
            aria-expanded={showCreatePanel}
            className="inline-flex shrink-0 items-center gap-1.5 bg-light-primary text-light-on-primary px-4 sm:px-5 py-2.5 font-label text-label-sm uppercase tracking-widest hover:bg-olive transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">person_add</span>
            <span>{showCreatePanel ? "Close" : "Add User"}</span>
          </button>
        </header>

        <main className="flex-1 px-6 lg:px-10 py-8 flex flex-col gap-8 max-w-[1360px] w-full mx-auto">
          <nav aria-label="Breadcrumb" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <Link href="/admin" className="hover:text-light-on-surface">Admin</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-light-on-surface">Users</span>
          </nav>

          <CreateUserPanel
            open={showCreatePanel}
            busy={creating}
            onClose={() => setShowCreatePanel(false)}
            onSubmit={handleCreateUser}
          />

          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-4 py-3 text-on-olive-tint" role="status">{notice}</p>}

          <UsersStatistics stats={stats} />

          <UsersDirectory
            users={users}
            status={status}
            search={search}
            pagination={pagination}
            loading={loading}
            busyUserId={busyUserId}
            currentUserId={currentUser?.id || currentUser?._id}
            onStatusChange={changeStatus}
            onSearchChange={changeSearch}
            onPageChange={setPage}
            onToggleStatus={handleToggleStatus}
            onRemove={handleRemove}
          />
        </main>
      </div>
    </div>
  );
}
