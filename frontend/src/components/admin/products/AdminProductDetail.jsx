"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "../../../api/errors";
import {
  deleteProduct,
  getAdminProduct,
  updateProduct,
  uploadProductImage,
} from "../../../api/admin";
import { getAllCategories } from "../../../api/categories";
import AdminSidebar from "../AdminSidebar";
import ConfirmActionDialog from "../ConfirmActionDialog";
import ProductDetailsPanel from "./ProductDetailsPanel";
import ProductImagesPanel from "./ProductImagesPanel";
import ProductVariantsPanel from "./ProductVariantsPanel";

function getId(product) {
  return String(product.id || product._id || "");
}

function toDraft(product) {
  return {
    id: getId(product),
    name: product.name || "",
    slug: product.slug || "",
    category: product.category || "",
    price: product.price ?? "",
    description: product.description || "",
    isActive: product.isActive !== false,
    isFeatured: Boolean(product.isFeatured),
  };
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function ProductFlagsPanel({ draft, onChange }) {
  return (
    <section className="flex flex-col gap-5 border border-light-outline-variant bg-light-surface-container-lowest p-6">
      <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-sm text-light-on-surface">
        Visibility &amp; Flags
      </h2>
      {[
        { field: "isActive", label: "Active (isActive)" },
        { field: "isFeatured", label: "Featured (isFeatured)" },
      ].map(({ field, label }, index) => (
        <label
          key={field}
          className={`flex cursor-pointer items-center justify-between gap-4 ${
            index ? "border-t border-light-outline-variant pt-4" : ""
          }`}
        >
          <span className="font-body text-body-md text-light-on-surface">{label}</span>
          <input
            type="checkbox"
            checked={draft[field]}
            onChange={(event) => onChange(field, event.target.checked)}
            className="rounded-none border-light-outline text-light-primary focus:ring-light-primary"
          />
        </label>
      ))}
    </section>
  );
}

function ProductMetadataPanel({ product }) {
  return (
    <section className="flex flex-col gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
      <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-sm text-light-on-surface">
        Record Metadata
      </h2>
      {[
        ["ObjectId (_id)", getId(product)],
        ["createdAt", formatDate(product.createdAt)],
        ["updatedAt", formatDate(product.updatedAt)],
      ].map(([label, value], index) => (
        <div key={label} className={`flex flex-col gap-1 ${index ? "border-t border-light-outline-variant pt-3" : ""}`}>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            {label}
          </span>
          <span className="break-all font-mono text-mono-sm tabular-nums text-light-on-surface">
            {value}
          </span>
        </div>
      ))}
    </section>
  );
}

export default function AdminProductDetail({ id }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [product, setProduct] = useState(null);
  const [draft, setDraft] = useState(null);
  const [variants, setVariants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [notice, setNotice] = useState("");

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getAdminProduct(id);
      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to load this product.");
      }
      setProduct(response.data);
      setDraft(toDraft(response.data));
      setVariants(Array.isArray(response.data.variants) ? response.data.variants : []);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load this product."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProduct();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadProduct]);

  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const response = await getAllCategories(1, 100);
        if (!response?.success || !Array.isArray(response.data)) {
          throw new Error(response?.message || "Unable to load categories.");
        }
        if (active) setCategories(response.data);
      } catch (requestError) {
        if (active) setCategoryError(getErrorMessage(requestError, "Unable to load categories."));
      }
    }
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  function changeDraft(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function changeVariant(index, field, value) {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [field]: value } : variant
      )
    );
  }

  function addVariant() {
    setVariants((current) => [
      ...current,
      { size: "M", color: "", stock: 0, isActive: true },
    ]);
  }

  function removeVariant(index) {
    setVariants((current) => current.filter((_variant, variantIndex) => variantIndex !== index));
  }

  async function handleSave() {
    if (!draft || !product) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const preparedVariants = variants.map((variant) => {
        const color = String(variant.color || "").trim();
        const stock = Number(variant.stock);
        const price = variant.price === "" || variant.price == null
          ? undefined
          : Number(variant.price);

        if (!color || !Number.isInteger(stock) || stock < 0) {
          throw new Error("Every variant needs a color and a non-negative whole-number stock value.");
        }
        if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
          throw new Error("Variant prices must be non-negative numbers.");
        }

        return {
          size: variant.size,
          color,
          stock,
          ...(price !== undefined ? { price } : {}),
          isActive: variant.isActive !== false,
        };
      });

      const response = await updateProduct(id, {
        name: draft.name.trim(),
        description: draft.description.trim(),
        category: draft.category,
        price: Number(draft.price),
        variants: preparedVariants,
        isActive: draft.isActive,
        isFeatured: draft.isFeatured,
      });
      if (!response?.success) {
        throw new Error(response?.message || "Unable to save product changes.");
      }
      await loadProduct();
      setNotice(response.message || "Product details saved.");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save product changes."));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(files) {
    if (!files.length) return;
    setUploading(true);
    setError("");
    setNotice("");

    let uploaded = 0;
    let uploadFailure = "";
    try {
      for (const file of files) {
        const response = await uploadProductImage(id, file);
        if (!response?.success) {
          throw new Error(response?.message || `Unable to upload ${file.name}.`);
        }
        uploaded += 1;
      }
    } catch (uploadError) {
      uploadFailure = getErrorMessage(uploadError);
    }

    try {
      const refreshResponse = await getAdminProduct(id);
      if (refreshResponse?.success && refreshResponse.data) {
        setProduct(refreshResponse.data);
      } else if (!uploadFailure) {
        uploadFailure = refreshResponse?.message || "Images uploaded, but the product could not be refreshed.";
      }
    } catch (refreshError) {
      if (!uploadFailure) uploadFailure = getErrorMessage(refreshError);
    }

    if (uploadFailure) {
      setError(
        uploaded
          ? `Uploaded ${uploaded} of ${files.length} images. ${uploadFailure}`
          : uploadFailure
      );
    } else {
      setNotice(`${uploaded} ${uploaded === 1 ? "image" : "images"} uploaded successfully.`);
    }
    setUploading(false);
  }

  function requestDelete() {
    setDeleteError("");
    setConfirmDelete(true);
  }

  async function handleDelete() {
    if (!product) return;
    setDeleting(true);
    setError("");
    setDeleteError("");
    setNotice("");
    try {
      const response = await deleteProduct(id);
      if (!response?.success) {
        throw new Error(response?.message || "Unable to delete this product.");
      }
      router.push("/admin/products");
    } catch (requestError) {
      setDeleteError(getErrorMessage(requestError, "Unable to delete this product."));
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
        activeKey="products"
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
              href="/admin/products"
              className="inline-flex shrink-0 items-center gap-1.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Products</span>
            </Link>
            <span className="hidden text-light-outline-variant sm:inline" aria-hidden="true">/</span>
            <h1 className="truncate font-headline text-headline-sm text-light-on-surface">
              {product?.name || "Product Details"}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {product && (
              <Link
                href={`/products/${encodeURIComponent(getId(product))}`}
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
              disabled={!draft || loading || saving || deleting}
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
            <Link href="/admin/products" className="hover:text-light-on-surface">Products</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-light-on-surface">Details</span>
          </nav>

          {error && <p className="border border-error px-4 py-3 text-error" role="alert">{error}</p>}
          {categoryError && <p className="border border-sand px-4 py-3 text-on-sand" role="status">{categoryError}</p>}
          {notice && <p className="border border-olive/40 bg-olive-tint px-5 py-3.5 text-on-olive-tint" role="status">{notice}</p>}

          {loading && !product ? (
            <p className="border border-light-outline-variant bg-light-surface-container-lowest px-5 py-8 text-center font-body text-body-md text-light-on-surface-variant" role="status">
              Loading product...
            </p>
          ) : product && draft ? (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-8 lg:col-span-8">
                <ProductDetailsPanel
                  draft={draft}
                  categories={categories}
                  onChange={changeDraft}
                />
                <ProductImagesPanel
                  images={Array.isArray(product.images) ? product.images : []}
                  busy={uploading}
                  onUpload={handleUpload}
                />
                <ProductVariantsPanel
                  variants={variants}
                  onAdd={addVariant}
                  onChange={changeVariant}
                  onRemove={removeVariant}
                />
              </div>

              <aside className="flex flex-col gap-6 lg:col-span-4">
                <ProductFlagsPanel draft={draft} onChange={changeDraft} />
                <ProductMetadataPanel product={product} />
                <section className="flex flex-col gap-4 border border-light-outline-variant bg-light-surface-container-lowest p-6">
                  <h2 className="font-headline text-headline-sm text-light-on-surface">Delete Product</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Permanently remove this product record from the catalog.
                  </p>
                  <button
                    type="button"
                    onClick={requestDelete}
                    disabled={deleting || saving}
                    className="w-full border border-error px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-error transition-colors hover:bg-error hover:text-on-error disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deleting ? "Deleting..." : "Delete Product"}
                  </button>
                </section>
              </aside>
            </div>
          ) : (
            <section className="flex flex-col items-center gap-4 border border-light-outline-variant bg-light-surface-container-lowest px-6 py-12 text-center">
              <h2 className="font-headline text-headline-sm text-light-on-surface">Product unavailable</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {error || "This product could not be found."}
              </p>
              <Link href="/admin/products" className="border-b border-light-primary pb-1 font-label text-label-sm uppercase tracking-widest">
                Return to products
              </Link>
            </section>
          )}
        </main>
      </div>
      <ConfirmActionDialog
        open={confirmDelete}
        title="Delete product?"
        message={product ? `Permanently delete "${product.name}"? This action cannot be undone.` : ""}
        busy={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onClose={closeDeleteDialog}
      />
    </div>
  );
}
