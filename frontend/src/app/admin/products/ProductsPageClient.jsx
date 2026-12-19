"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getErrorMessage } from "../../../api/errors";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  uploadProductImage,
} from "../../../api/admin";
import { getAllCategories } from "../../../api/categories";
import AdminSidebar from "../../../components/admin/AdminSidebar";
import ConfirmActionDialog from "../../../components/admin/ConfirmActionDialog";
import ProductCreatePanel from "../../../components/admin/products/ProductCreatePanel";
import ProductsDirectory, {
  getStockStatus,
} from "../../../components/admin/products/ProductsDirectory";
import ProductsStatistics from "../../../components/admin/products/ProductsStatistics";

const PAGE_SIZE = 10;
const EMPTY_PAGINATION = {
  currentPage: 1,
  totalProducts: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function getProductId(product) {
  return String(product.id || product._id || "");
}


export default function AdminProductsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyProductId, setBusyProductId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProducts = useCallback(async (options = {}) => {
    setLoading(true);
    setError("");
    try {
      const requestPage = options.page ?? page;
      const requestSearch = options.search ?? search;
      const response = await getProducts({
        page: requestPage,
        limit: PAGE_SIZE,
        ...(requestSearch.trim() ? { search: requestSearch.trim() } : {}),
      });
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error(response?.message || "Unable to load products.");
      }
      setProducts(response.data);
      setPagination(response.pagination || EMPTY_PAGINATION);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load products."));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProducts();
    }, search.trim() ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadProducts, search]);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      setLoadingCategories(true);
      setCategoryError("");
      try {
        const response = await getAllCategories(1, 100);
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load categories.");
        }
        if (active) setCategories(response.data);
      } catch (requestError) {
        if (active) {
          setCategoryError(getErrorMessage(requestError, "Unable to load categories."));
        }
      } finally {
        if (active) setLoadingCategories(false);
      }
    }
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateProduct(payload) {
    setCreating(true);
    setError("");
    setCategoryError("");
    setNotice("");
    try {
      const response = await createProduct({
        name: payload.name,
        description: payload.description,
        category: payload.category,
        price: payload.price,
        stock: payload.stock,
        images: [],
        variants: [],
        isFeatured: false,
        isActive: true,
      });
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to create product.");
      }

      const createdId = getProductId(response.data);
      let uploadFailure = "";
      if (payload.image) {
        try {
          const uploadResponse = await uploadProductImage(createdId, payload.image);
          if (!uploadResponse?.success) {
            throw new Error(uploadResponse?.message || "Unable to upload the image.");
          }
        } catch (uploadError) {
          uploadFailure = getErrorMessage(uploadError);
        }
      }

      setShowCreatePanel(false);
      setPage(1);
      setSearch("");
      setStatus("all");
      await loadProducts({ page: 1, search: "" });
      setNotice(
        uploadFailure
          ? `Product created, but its image could not be uploaded: ${uploadFailure}`
          : response.message || "Product created successfully."
      );
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create product."));
      return false;
    } finally {
      setCreating(false);
    }
  }

  async function handleRestock(product) {
    const productId = getProductId(product);
    setBusyProductId(productId);
    setError("");
    setNotice("");
    try {
      const response = await updateProduct(productId, {
        name: product.name,
        description: product.description,
        category: product.category,
        price: Number(product.price),
        stock: (Number(product.stock) || 0) + 10,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to restock this product.");
      }
      setNotice(`${product.name} restocked by 10 units.`);
      await loadProducts();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to restock this product."));
    } finally {
      setBusyProductId("");
    }
  }

  function handleDelete(product) {
    setDeleteTarget(product);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const product = deleteTarget;
    const productId = getProductId(product);
    setBusyProductId(productId);
    setError("");
    setDeleteError("");
    setNotice("");
    try {
      const response = await deleteProduct(productId);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete this product.");
      }
      setNotice(response.message || "Product deleted.");
      setDeleteTarget(null);
      if (products.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadProducts();
      }
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete this product."));
    } finally {
      setBusyProductId("");
    }
  }

  function closeDeleteDialog() {
    if (busyProductId) return;
    setDeleteTarget(null);
    setDeleteError("");
  }

  function changeStatus(nextStatus) {
    setStatus(nextStatus);
    setNotice("");
  }

  function changeSearch(nextSearch) {
    setSearch(nextSearch);
    setPage(1);
    setNotice("");
  }

  const lowStock = products.filter(
    (product) => getStockStatus(Number(product.stock) || 0) === "Low Stock"
  ).length;
  const outOfStock = products.filter(
    (product) => getStockStatus(Number(product.stock) || 0) === "Out of Stock"
  ).length;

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
        activeKey="products"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-2 border-b border-light-outline-variant bg-light-surface px-4 sm:gap-4 sm:px-6 lg:px-10">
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
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">Products</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowCreatePanel((visible) => !visible)}
            aria-expanded={showCreatePanel}
            className="inline-flex shrink-0 items-center gap-1.5 bg-light-primary px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-olive sm:px-5"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">add_box</span>
            <span>{showCreatePanel ? "Close" : "Add Product"}</span>
          </button>
        </header>

        <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-8 px-6 py-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <Link href="/admin" className="hover:text-light-on-surface">Admin</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-light-on-surface">Products</span>
          </nav>

          <ProductCreatePanel
            open={showCreatePanel}
            categories={categories}
            busy={creating || loadingCategories}
            onClose={() => setShowCreatePanel(false)}
            onSubmit={handleCreateProduct}
          />

          {categoryError && (
            <p className="border border-error px-4 py-3 text-error" role="alert">
              {categoryError}
            </p>
          )}
          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-4 py-3 text-on-olive-tint" role="status">{notice}</p>}

          <ProductsStatistics
            total={pagination.totalProducts}
            lowStock={lowStock}
            outOfStock={outOfStock}
            pageCount={products.length}
          />

          <ProductsDirectory
            products={products}
            status={status}
            search={search}
            pagination={pagination}
            loading={loading}
            busyProductId={busyProductId}
            onStatusChange={changeStatus}
            onSearchChange={changeSearch}
            onPageChange={setPage}
            onRestock={handleRestock}
            onDelete={handleDelete}
          />
        </main>
      </div>
      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={deleteTarget ? `Permanently delete "${deleteTarget.name}"? This action cannot be undone.` : ""}
        busy={Boolean(busyProductId)}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDeleteDialog}
      />
    </div>
  );
}
