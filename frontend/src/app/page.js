"use client";

import { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import FeaturedCategories from "../components/FeaturedCategories";
import ProductCard from "../components/ProductCard";
import StyleAssistant from "../components/StyleAssistant";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import { getAllProducts } from "../api/product";

const PRODUCTS_PAGE_SIZE = 6;

//const products = [
//    { id:"0",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"1",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"2",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"3",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"4",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"5",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"6",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"7",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"8",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"9",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"10",name: "Relaxed Linen Overshirt", price: 185, description: "Sand — 100% Belgian Linen", alt: "Relaxed Linen Overshirt in Sand", image: "https://lh3.googleusercontent.com/aida/ALJJyrAIilvL7CBJRcKrV_xt2JzD25BamCXBjiicz90C8FXq5L3x_MqLfMkr7pwNE_JE47Wg0Ys-TZW1JMEuyi4emdEm42CP8s5KkjMWF7wWKSvvnOBchGFe7wVNtx4028sYVCBUfBw4lHlFmLLuPB8rRKsrEzDkhiXLgSHxJLD7-YiNDpQuqQ4obYN4vg9zGoFSE_SXSn3pWLHyel1gZePtRAq28VuVPiSW4MStKkT6J9nSOTNtQnFMeTm0gA" },
//  { id:"11",name: "Pleated Wool Trousers", price: 240, description: "Charcoal — Italian Virgin Wool", alt: "Pleated Wool Trousers in Charcoal", image: "https://lh3.googleusercontent.com/aida/ALJJyrAVMEN4dc1cOtfFlLnl3dtHhc_fCwHZBKU6sBrPV0HLr7Rat3Xsi11ZDWA7jCEhImCUcPCplKbYH8JiYr18CZP2fNrOoZlQCqbfIpuXVX3AwWSYBbiAk2cDsVb8zvqLr0CAwnc5adF6ofHWERmSbE_0T73ZlQA6zEsRIgEhn4IFeNOT6TlbR9rpLGI5JRvmgD14_slH-op8Djo4wCMUCkhv7xrX-4dySnO1abg6Eh4TSpIqg3UNEQ" },
//  { id:"12",name: "Fine Merino Crewneck", price: 165, description: "Muted Olive — Extra-Fine Merino", alt: "Fine Merino Crewneck in Muted Olive", image: "https://lh3.googleusercontent.com/aida/ALJJyrCVjxYTO0DE6c1yGDBsKOrIlnFeUsPZrgDiNOFM9w5p-IyCgRgaCaUtCeHfSvpm7cEQTzns0w71vwZwwh7jHcMjr_Ig_WF2LTUOvPqsrW3CGk5JNCNLNl07ZDeKndUTEDc-0mkW7HEbTVfP8XJollUtbVsSZM8YurdWgUm4aBOjn-aGJlL556jgfBkCT_Y14I29xOMP6QKIQgFE0gIS2VurL6mgxcZcbu9NY7JPt52oV3XC0w" },
//  { id:"13",name: "Double-Faced Overcoat", price: 490, description: "Warm Taupe — Wool & Cashmere", alt: "Double-Faced Overcoat in Warm Taupe", image: "https://lh3.googleusercontent.com/aida/ALJJyrDCkAK27YeK-2wXteWZXVt7C-45qxoonpdqjPr_yY8UaF_ksiovyxJw5VT2azCib0oiY_i0M1L7KL9rUHTXb5mfW0i8uU2Xt-gI9jN3p5SxVwakZ4ejDsWX4Acyr1JEoFWM9JYc2PskTrTmRceA0GG7ZcZTgeZ4C8eWuTVW-cefeNlJSZTAQZGbnczUQryF763a2-Z9T4HS2pdoOnPuZKBGyajOZcaKmnV9P2MeimTbQGbCJg" },
//];
//

export default function Home() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const paginationRef = useRef(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const results = await getAllProducts(1, PRODUCTS_PAGE_SIZE);
        if (!results?.success || !Array.isArray(results.data)) {
          throw new Error(results?.message || "Unable to load products.");
        }
        if (!active) return;
        setProducts(results.data);
        setPagination(results.pagination);
        paginationRef.current = results.pagination;

      } catch (error) {
        if (active) setError(error?.message || "Unable to load products.");

      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  async function loadMoreProducts() {
    const currentPagination = paginationRef.current;
    if (!currentPagination?.hasNextPage || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);

    try {
      const nextPage = currentPagination.currentPage + 1;
      const results = await getAllProducts(nextPage, PRODUCTS_PAGE_SIZE);
      if (!results?.success || !Array.isArray(results.data)) {
        throw new Error(results?.message || "Unable to load more products.");
      }

      setProducts((currentProducts) => [...currentProducts, ...results.data]);
      setPagination(results.pagination);
      paginationRef.current = results.pagination;
    } catch (requestError) {
      setError(requestError?.message || "Unable to load more products.");
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  function handleProductsScroll(event) {
    const container = event.currentTarget;
    const remainingScroll = container.scrollWidth - container.scrollLeft - container.clientWidth;
    if (remainingScroll <= 200) void loadMoreProducts();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header activeIndex={0} />
      <main className="flex-1">
        <Hero />
        <FeaturedCategories />
        <section id="new-arrivals" className="max-w-[1360px] mx-auto px-6 lg:px-10 py-section border-t border-light-outline-variant">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant block mb-2">Just Landed</span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">New Arrivals</h2>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {String(pagination?.totalProducts ?? products.length).padStart(2, "0")} PIECES
            </span>
          </div>
          <div
            role="region"
            aria-label="New arrivals"
            tabIndex={0}
            onScroll={handleProductsScroll}
            className="scrollbar-hidden overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
          >
            <div className="flex w-max items-stretch gap-gutter-lg">
              {products.map((product) => (
                <div key={product._id} className="w-[min(78vw,300px)] shrink-0 snap-start">
                  <ProductCard product={product} />
                </div>
              ))}
              {loadingMore && (
                <p className="flex w-[min(78vw,300px)] shrink-0 snap-start items-center justify-center font-body text-body-md text-light-on-surface-variant" role="status">
                  Loading more products...
                </p>
              )}
            </div>
          </div>
          {error && (
            <p className="mt-2 border border-error px-4 py-3 text-error" role="alert">
              {error}
            </p>
          )}
          {loading && (
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant" role="status">
              Loading products...
            </p>
          )}
        </section>
        <section id="our-story" className="bg-light-surface-container-low border-y border-light-outline-variant py-section lg:py-section-lg px-6"><div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-6"><span className="font-label text-label-sm uppercase tracking-widest text-olive">Philosophy</span><h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">Less, but Better.</h2><p className="font-body text-body-lg text-light-on-surface-variant text-pretty">RAWAJ is built on the belief that a considered wardrobe requires fewer decisions, not more. We focus on enduring silhouettes, natural fibers, and quiet tailoring that age with character across seasons.</p></div></section>
        <StyleAssistant />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
