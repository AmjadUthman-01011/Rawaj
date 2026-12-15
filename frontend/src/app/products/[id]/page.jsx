
import { Suspense } from "react";
import ProductPageClient from "../../../components/products/ProductPageClient";

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<div>Loading product...</div>}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }) {
  const { id } = await params;

  console.log("ProductPage params:", id);

  return <ProductPageClient id={id} />;
}
