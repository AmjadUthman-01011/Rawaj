"use client";

import { useEffect, useState } from "react";
import { getAllProducts } from "../../api/product";
import { getErrorMessage } from "../../api/errors";
import ProductCard from "../ProductCard";

export default function CartRecommendations({ items = [] }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRecommendations() {
      try {
        const result = await getAllProducts(1, 100);
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Unable to load recommendations.");
        }
        if (active) setProducts(result.data);
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRecommendations();
    return () => {
      active = false;
    };
  }, []);

  const cartProductIds = new Set(
    items.map((item) => String(item.product?.id || item.product?._id || ""))
  );
  const recommendations = products
    .filter((product) => !cartProductIds.has(String(product._id)))
    .slice(0, 4);

  return (
    <section className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section border-t border-light-outline-variant">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">
            Complete the Wardrobe
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            You May Also Consider
          </h2>
        </div>
      </div>
      {loading ? (
        <p role="status" className="py-8 font-body text-body-md text-light-on-surface-variant">
          Loading recommendations...
        </p>
      ) : error ? (
        <p role="alert" className="py-8 font-body text-body-md text-error">
          {error}
        </p>
      ) : recommendations.length === 0 ? (
        <p className="py-8 font-body text-body-md text-light-on-surface-variant">
          No other products are available right now.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {recommendations.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
