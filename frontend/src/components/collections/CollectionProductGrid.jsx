import ProductCard from "../ProductCard";

export default function CollectionProductGrid({ products, onAdd }) {
  console.log("CollectionProductGrid products:", products);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}
