"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCategories } from "../../api/categories";
import CategoryCard from "../../components/categories/CategoryCard";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const PAGE_SIZE = 100;

export default function ShopPage() {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCategories() {
      try {
        const result = await getAllCategories(page, PAGE_SIZE);
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Unable to load categories.");
        }
        if (active) {
          setCategories(result.data);
          setPagination(result.pagination);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load categories."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCategories();
    return () => {
      active = false;
    };
  }, [page, retryCount]);

  function changePage(nextPage) {
    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header bagCount={0} activeIndex={1} />
      <main className="flex-1">
        <nav
          aria-label="Breadcrumb"
          className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-6"
        >
          <ol className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <li><Link href="/" className="hover:text-light-on-surface">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-light-on-surface">Categories</li>
          </ol>
        </nav>

        <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-12 pb-10 lg:pt-16">
          <span className="font-label text-label-sm uppercase tracking-widest text-olive block mb-3">
            Curated Wardrobe
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-display-md text-light-on-surface">
            All Categories
          </h1>
          <p className="mt-4 max-w-2xl font-body text-body-lg text-light-on-surface-variant">
            Explore considered pieces across the RAWAJ collection, from everyday
            essentials to timeless layers.
          </p>
        </section>

        <section
          aria-label="All categories"
          className="max-w-[1360px] mx-auto px-6 lg:px-10 pb-section"
        >
          {loading ? (
            <p role="status" className="py-12 font-body text-body-md text-light-on-surface-variant">
              Loading categories...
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
          ) : categories.length === 0 ? (
            <p className="py-12 font-body text-body-md text-light-on-surface-variant">
              No categories are available right now.
            </p>
          ) : (
            <>
              <div className="mb-8 flex items-center justify-between border-t border-light-outline-variant pt-5">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Browse the collection
                </h2>
                <span className="font-mono text-mono-sm uppercase text-light-on-surface-variant tabular-nums">
                  {pagination?.totalCategories ?? categories.length} categories
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                {categories.map((category) => (
                  <CategoryCard key={category._id} category={category} />
                ))}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <nav
                  aria-label="Category pages"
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