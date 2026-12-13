import ProductCategoryPageClient from "../../../components/productCategory/ProductCategoryPageClient";

export default async function ProductCategoryPage({ params }) {
  const { category } = await params;

  return <ProductCategoryPageClient categoryId={category} />;
}
