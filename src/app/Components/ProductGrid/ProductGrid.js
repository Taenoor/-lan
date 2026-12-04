import ProductCard from "../ProductCard/ProductCard";

export default function ProductGrid({ perfumes }) {
  return (
    <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-20 min-[1386px]:!grid-cols-4">
      {perfumes.map((perfume) => (
        <ProductCard key={perfume.id} perfume={perfume} />
      ))}
    </div>
  );
}