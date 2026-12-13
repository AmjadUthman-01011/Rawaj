import ProductPageClient from "../../../components/products/ProductPageClient";

export default async function ProductPage({ params }) {
  const { id } = await params;
  console.log("ProductPage params:", id);
  return <ProductPageClient id={id} />;
}
