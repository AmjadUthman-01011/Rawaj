"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProductById } from "../../api/product";
import Footer from "../Footer";
import Header from "../Header";
import ProductGallery from "./ProductGallery";
import ProductPurchasePanel from "./ProductPurchasePanel";
import { useCart } from "../../context/CartContext";

export default function ProductPageClient({ id }) {
  const { addItem, loading: cartLoading, mutating } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);

      try {
        const result = await getProductById(id);
        console.log("ProductPageClient fetchProduct result:", result);
        if (!result.success || !result.data || Array.isArray(result.data)) {
          throw new Error(result.message || "Unable to load this product.");
        }
        if (active) setProduct(result.data);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load this product."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {loading ? (
          <p role="status" className="max-w-[1360px] mx-auto px-6 lg:px-10 py-16">
            Loading product...
          </p>
        ) : error ? (
          <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-16" role="alert">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Product unavailable
            </h1>
            <p className="mt-3 font-body text-body-md text-light-on-surface-variant">
              {error}
            </p>
            <Link href="/shop" className="mt-6 inline-block underline">
              Return to the shop
            </Link>
          </section>
        ) : (
          <>
            <nav aria-label="Breadcrumb" className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-6 pb-4">
              <ol className="flex flex-wrap items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                <li><Link href="/" className="hover:text-light-on-surface">Home</Link></li>
                <li aria-hidden="true">/</li>
                <li><Link href="/shop" className="hover:text-light-on-surface">{product.category}</Link></li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-light-on-surface">{product.name}</li>
              </ol>
            </nav>

            <section className="max-w-[1360px] mx-auto px-6 lg:px-10 pb-section">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-7">
                  <ProductGallery key={product._id} product={product} />
                </div>
                <div className="lg:col-span-5 lg:sticky lg:top-28">
                  <ProductPurchasePanel
                    key={product._id}
                    product={product}
                    addItem={addItem}
                    isAdding={mutating}
                    cartLoading={cartLoading}
                  />
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
