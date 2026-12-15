
import { Suspense } from "react";
import ProductCategoryPageClient from "../../../components/productCategory/ProductCategoryPageClient";

export default function ProductCategoryPage({ params }) {
  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}

async function CategoryContent({ params }) {
  const { category } = await params;

  return <ProductCategoryPageClient categoryId={category} />;
}
