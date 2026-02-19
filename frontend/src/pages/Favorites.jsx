import { useMemo } from "react";
import { maxW } from "../lib/ui";
import ProductCard from "../components/ProductCard";

export default function FavoritesPage({ favIds, productsById, onToggleFav, onAdd, toasts }) {
  const favs = useMemo(
    () => Array.from(favIds).map(id => productsById[id]).filter(Boolean),
    [favIds, productsById]
  );
  if (!favs.length) return <div className={`px-4 ${maxW}`}>Ingen favoritter endnu.</div>;

  return (
    <div className={`px-4 ${maxW} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10`}>
      {favs.map(p => (
        <ProductCard
          key={p.id}
          p={p}
          isFav
          onToggleFav={() => { onToggleFav(p.id); toasts.push("Removed from favorites"); }}
          onAdd={() => { onAdd(p.id); toasts.push("Added to cart"); }}
        />
      ))}
    </div>
  );
}
