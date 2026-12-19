"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "../../../api/errors";
import {
  deleteCategory,
  getAdminCategories,
  getAdminCategory,
  updateCategory,
  uploadCategoryImage,
} from "../../../api/admin";
import AdminSidebar from "../AdminSidebar";
import ConfirmActionDialog from "../ConfirmActionDialog";
import CategoryDetailsPanel from "./CategoryDetailsPanel";
import CategoryImagePanel from "./CategoryImagePanel";
import CategoryManagementPanels from "./CategoryManagementPanels";

function getId(category) {
  return String(category.id || category._id || "");
}

function toDraft(category) {
  const parent = category.parent && typeof category.parent === "object"
    ? category.parent
    : null;

  return {
    id: getId(category),
    name: category.name || "",
    slug: category.slug || "",
    description: category.description || "",
    parentId: parent ? getId(parent) : (category.parent || ""),
    parent,
    sortOrder: String(category.sortOrder ?? 0),
    isActive: category.isActive !== false,
    isFeatured: Boolean(category.isFeatured),
  };
}

export default function AdminCategoryDetail({ id }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [category, setCategory] = useState(null);
  const [draft, setDraft] = useState(null);
  const [parentCategories, setParentCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingParents, setLoadingParents] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [parentError, setParentError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getAdminCategory(id);
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to load this category.");
      }
      setCategory(response.data);
      setDraft(toDraft(response.data));
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load this category."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void loadCategory();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [loadCategory]);

  useEffect(() => {
    let active = true;
    async function loadParentCategories() {
      setLoadingParents(true);
      setParentError("");
      try {
        const response = await getAdminCategories({ page: 1, limit: 100, status: "all" });
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load parent categories.");
        }
        if (active) setParentCategories(response.data);
      } catch (requestError) {
        if (active) {
          setParentError(getErrorMessage(requestError, "Unable to load parent categories."));
        }
      } finally {
        if (active) setLoadingParents(false);
      }
    }
    void loadParentCategories();
    return () => {
      active = false;
    };
  }, []);

  function changeDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleSave() {
    if (!draft || !category) return;
    const name = draft.name.trim();
    const sortOrder = Number(draft.sortOrder);
    if (!name) {
      setError("Category name is required.");
      return;
    }
    if (!Number.isSafeInteger(sortOrder) || sortOrder < 0) {
      setError("Sort order must be a non-negative whole number.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await updateCategory(id, {
        name,
        description: draft.description.trim(),
        parent: draft.parentId || null,
        sortOrder,
        isActive: draft.isActive,
        isFeatured: draft.isFeatured,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to save category changes.");
      }
      await loadCategory();
      setNotice(response.message || "Category details saved.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save category changes."));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(file) {
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const response = await uploadCategoryImage(id, file);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to upload the category image.");
      }
      await loadCategory();
      setNotice(response.message || "Category image uploaded successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to upload the category image."));
    } finally {
      setUploading(false);
    }
  }

  function requestDelete() {
    setDeleteError("");
    setConfirmDelete(true);
  }

  async function handleDelete() {
    if (!category) return;
    setDeleting(true);
    setError("");
    setDeleteError("");
    setNotice("");
    try {
      const response = await deleteCategory(id);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete this category.");
      }
      router.push("/admin/categories");
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete this category."));
      setDeleting(false);
    }
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setConfirmDelete(false);
    setDeleteError("");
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
        activeKey="categories"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-light-outline-variant bg-light-surface px-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open admin navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-light-outline-variant text-light-on-surface hover:border-light-primary lg:hidden"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
            </button>
            <Link
              href="/admin/categories"
              className="inline-flex shrink-0 items-center gap-1.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Categories</span>
            </Link>
            <span className="hidden text-light-outline-variant sm:inline" aria-hidden="true">/</span>
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">
              {category?.name || "Category Details"}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {category?.isActive && (
              <Link
                href={`/productCategory/${encodeURIComponent(id)}`}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 border border-light-outline-variant px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface hover:border-light-primary sm:inline-flex"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">open_in_new</span>
                <span>View Live</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!draft || loading || saving || deleting || loadingParents}
              className="inline-flex items-center gap-1.5 bg-light-primary px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary hover:bg-olive disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">save</span>
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-6 px-6 py-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <Link href="/admin" className="hover:text-light-on-surface">Admin</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <Link href="/admin/categories" className="hover:text-light-on-surface">Categories</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-light-on-surface">Details</span>
          </nav>

          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {parentError && <p className="border border-sand px-4 py-3 text-on-sand" role="status">{parentError}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-5 py-3.5 text-on-olive-tint" role="status">{notice}</p>}

          {loading && !category ? (
            <p className="border border-light-outline-variant bg-light-surface-container-lowest px-5 py-8 text-center font-body text-body-md text-light-on-surface-variant" role="status">
              Loading category...
            </p>
          ) : category && draft ? (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-8 lg:col-span-8">
                <CategoryDetailsPanel
                  draft={draft}
                  categories={parentCategories}
                  onChange={changeDraft}
                />
                <CategoryImagePanel
                  image={category.image || ""}
                  busy={uploading}
                  onUpload={handleUpload}
                />
              </div>

              <aside className="flex flex-col gap-6 lg:col-span-4">
                <CategoryManagementPanels
                  category={category}
                  draft={draft}
                  onChange={changeDraft}
                  onDelete={requestDelete}
                  deleting={deleting}
                  saving={saving}
                />
              </aside>
            </div>
          ) : (
            <section className="flex flex-col items-center gap-4 border border-light-outline-variant bg-light-surface-container-lowest px-6 py-12 text-center">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Category unavailable</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {error || "This category could not be found."}
              </p>
              <Link href="/admin/categories" className="border-b border-light-primary pb-1 font-label text-label-sm uppercase tracking-widest">
                Return to categories
              </Link>
            </section>
          )}
        </main>
      </div>
      <ConfirmActionDialog
        open={confirmDelete}
        title="Delete category?"
        message={category ? `Permanently delete "${category.name}"? Categories with products or subcategories cannot be deleted.` : ""}
        busy={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={closeDeleteDialog}
      />
    </div>
  );
}
