"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCategoryById } from "../../api/categories";
import { getProductsByCategory } from "../../api/product";
import CollectionProductGrid from "../collections/CollectionProductGrid";
import Footer from "../Footer";
import Header from "../Header";

const PAGE_SIZE = 100;

export default function ProductCategoryPageClient({ categoryId }) {
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [bagCount, setBagCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCategoryProducts() {
      try {
        const categoryResult = await getCategoryById(categoryId);
        const productResult = await getProductsByCategory(categoryResult.data.slug, page, PAGE_SIZE);
        console.log("ProductCategoryPageClient fetchCategoryProducts categoryResult:", categoryResult);
        if (
          !categoryResult.success ||
          !categoryResult.data ||
          !productResult.success ||
          !Array.isArray(productResult.data)
        ) {
          throw new Error(
            categoryResult.message ||
              productResult.message ||
              "Unable to load this category."
          );
        }

        if (active) {
          setCategory(categoryResult.data);
          setProducts(productResult.data);
          setPagination(productResult.pagination);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load this category."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCategoryProducts();
    return () => {
      active = false;
    };
  }, [categoryId, page, retryCount]);

  function changePage(nextPage) {
    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header bagCount={bagCount} activeIndex={1} />
      <main className="flex-1">
        <nav
          aria-label="Breadcrumb"
          className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-6"
        >
          <ol className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <li><Link href="/" className="hover:text-light-on-surface">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/shop" className="hover:text-light-on-surface">Categories</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-light-on-surface">
              {category?.name || "Category"}
            </li>
          </ol>
        </nav>

        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-12 pb-10 lg:pt-16">
          <span className="font-label text-label-sm uppercase tracking-widest text-olive block mb-3">
            RAWAJ Collection
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-md text-light-on-surface">
            {category?.name || "Category"}
          </h1>
          {category?.description && (
            <p className="mt-4 max-w-2xl font-body text-body-lg text-light-on-surface-variant">
              {category.description}
            </p>
          )}
        </section>

        <section
          aria-label={`Products in ${category?.name || "category"}`}
          className="max-w-[1360px] mx-auto px-6 lg:px-10 pb-section"
        >
          {loading ? (
            <p role="status" className="py-12 font-body text-body-md text-light-on-surface-variant">
              Loading products...
            </p>
          ) : error ? (
            <div role="alert" className="py-12">
              <p className="font-body text-body-md text-error">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError("");
                  setRetryCount((count) => count + 1);
                }}
                className="mt-4 border border-light-primary px-5 py-2.5 font-label text-label-lg uppercase tracking-widest text-light-on-surface hover:bg-light-primary hover:text-light-on-primary"
              >
                Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <p className="py-12 font-body text-body-md text-light-on-surface-variant">
              No products are available in this category.
            </p>
          ) : (
            <>
              <div className="mb-8 flex items-center justify-between border-t border-light-outline-variant pt-5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {category.name}
                </h2>
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant tabular-nums">
                  {pagination?.totalProducts ?? products.length} pieces
                </span>
              </div>
              <CollectionProductGrid
                products={products}
                onAdd={() => setBagCount((count) => count + 1)}
              />
              {pagination && pagination.totalPages > 1 && (
                <nav
                  aria-label="Product pages"
                  className="mt-12 flex items-center justify-between border-t border-light-outline-variant pt-6"
                >
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={!pagination.hasPreviousPage}
                    className="font-label text-label-lg uppercase tracking-widest text-light-on-surface underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={!pagination.hasNextPage}
                    className="font-label text-label-lg uppercase tracking-widest text-light-on-surface underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
