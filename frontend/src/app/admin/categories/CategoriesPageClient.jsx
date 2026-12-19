"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getErrorMessage } from "../../../api/errors";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
  uploadCategoryImage,
} from "../../../api/admin";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import ConfirmActionDialog from "../../../components/admin/ConfirmActionDialog";
import CategoryCreatePanel from "../../../components/admin/categories/CategoryCreatePanel";
import CategoriesDirectory from "../../../components/admin/categories/CategoriesDirectory";
import CategoriesStatistics from "../../../components/admin/categories/CategoriesStatistics";

const PAGE_SIZE = 10;
const EMPTY_PAGINATION = {
  currentPage: 1,
  totalCategories: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
  stats: { totalCategories: 0, featuredCategories: 0 },
};

function getCategoryId(category) {
  return String(category.id || category._id || "");
}

export default function AdminCategoriesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyCategoryId, setBusyCategoryId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async (options = {}) => {
    setLoading(true);
    setError("");
    try {
      const requestPage = options.page ?? page;
      const requestSearch = options.search ?? search;
      const requestStatus = options.status ?? status;
      const response = await getAdminCategories({
        page: requestPage,
        limit: PAGE_SIZE,
        status: requestStatus,
        ...(requestSearch.trim() ? { search: requestSearch.trim() } : {}),
      });
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error(response?.message || "Unable to load categories.");
      }
      setCategories(response.data);
      setPagination(response.pagination || EMPTY_PAGINATION);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load categories."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategories();
    }, search.trim() ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadCategories, search]);

  useEffect(() => {
    let active = true;
    async function loadParentOptions() {
      try {
        const response = await getAdminCategories({ page: 1, limit: 100, status: "all" });
        if (active && response?.success && Array.isArray(response.data)) {
          setAllCategories(response.data);
        }
      } catch {
        // The directory already surfaces category request errors.
      }
    }
    void loadParentOptions();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateCategory(payload) {
    setCreating(true);
    setError("");
    setNotice("");
    try {
      const response = await createCategory({
        name: payload.name,
        description: payload.description,
        parent: payload.parent,
        isFeatured: payload.isFeatured,
        isActive: payload.isActive,
        sortOrder: payload.sortOrder,
      });
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to create category.");
      }

      const createdId = getCategoryId(response.data);
      let uploadFailure = "";
      if (payload.image) {
        try {
          const uploadResponse = await uploadCategoryImage(createdId, payload.image);
          if (!uploadResponse?.success) {
            throw new Error(uploadResponse?.message || "Unable to upload the image.");
          }
        } catch (uploadError) {
          uploadFailure = getErrorMessage(uploadError);
        }
      }

      setShowCreatePanel(false);
      setPage(1);
      setStatus("all");
      setSearch("");
      await loadCategories({ page: 1, status: "all", search: "" });
      setNotice(
        uploadFailure
          ? `Category created, but its image could not be uploaded: ${uploadFailure}`
          : response.message || "Category created successfully."
      );
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create category."));
      return false;
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(category) {
    const categoryId = getCategoryId(category);
    setBusyCategoryId(categoryId);
    setError("");
    setNotice("");
    try {
      const response = await updateCategory(categoryId, {
        name: category.name,
        description: category.description || "",
        parent: typeof category.parent === "object" ? (category.parent._id || category.parent.id || null) : (category.parent || null),
        isFeatured: Boolean(category.isFeatured),
        isActive: !category.isActive,
        sortOrder: Number(category.sortOrder) || 0,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to update category status.");
      }
      setNotice(response.message || "Category status updated.");
      await loadCategories();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update category status."));
    } finally {
      setBusyCategoryId("");
    }
  }

  function handleDelete(category) {
    setDeleteTarget(category);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const category = deleteTarget;
    const categoryId = getCategoryId(category);
    setBusyCategoryId(categoryId);
    setError("");
    setDeleteError("");
    setNotice("");
    try {
      const response = await deleteCategory(categoryId);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete category.");
      }
      setNotice(response.message || "Category deleted.");
      setDeleteTarget(null);
      if (categories.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadCategories();
      }
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete category."));
    } finally {
      setBusyCategoryId("");
    }
  }

  function closeDeleteDialog() {
    if (busyCategoryId) return;
    setDeleteTarget(null);
    setDeleteError("");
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
        <button type="button" aria-label="Close admin navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-charcoal-black/50 lg:hidden" />
      )}
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} activeKey="categories" />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-2 border-b border-light-outline-variant bg-light-surface px-4 sm:gap-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button type="button" aria-label="Open admin navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-light-outline-variant text-light-on-surface hover:border-light-primary lg:hidden">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
            </button>
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">Categories</h1>
          </div>
          <button type="button" onClick={() => setShowCreatePanel((visible) => !visible)} aria-expanded={showCreatePanel} className="inline-flex shrink-0 items-center gap-1.5 bg-light-primary px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-olive sm:px-5">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">create_new_folder</span>
            <span>{showCreatePanel ? "Close" : "Add Category"}</span>
          </button>
        </header>

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-8 px-6 py-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <Link href="/admin" className="hover:text-light-on-surface">Admin</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-light-on-surface">Categories</span>
          </nav>

          <CategoryCreatePanel open={showCreatePanel} categories={allCategories} busy={creating} onClose={() => setShowCreatePanel(false)} onSubmit={handleCreateCategory} />

          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-4 py-3 text-on-olive-tint" role="status">{notice}</p>}

          <CategoriesStatistics
            total={pagination.stats?.totalCategories || 0}
            featured={pagination.stats?.featuredCategories || 0}
          />
          <CategoriesDirectory
            categories={categories}
            status={status}
            search={search}
            pagination={pagination}
            loading={loading}
            busyCategoryId={busyCategoryId}
            onStatusChange={changeStatus}
            onSearchChange={changeSearch}
            onPageChange={setPage}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
          />
        </main>
      </div>
      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={deleteTarget ? `Permanently delete "${deleteTarget.name}"? Categories with products or subcategories cannot be deleted.` : ""}
        busy={Boolean(busyCategoryId)}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDeleteDialog}
      />
    </div>
  );
}