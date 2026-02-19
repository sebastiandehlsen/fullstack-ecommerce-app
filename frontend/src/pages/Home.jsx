import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { api, qs } from "../api";
import { maxW } from "../lib/ui";
import SkeletonCard from "../components/SkeletonCard";
import ProductCard from "../components/ProductCard";

function SectionCarousel({ title, category, favIds, onToggleFav, onAdd, toasts }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [start, setStart] = useState(0);
  const visible = 3;

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(`/products${qs({ category, sort_by: "id", order: "asc", limit: 40, offset: 0 })}`)
      .then(r => alive && setItems(r.data))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [category]);

  function prev() { setStart(i => Math.max(0, i - visible)); }
  function next() { setStart(i => Math.min(Math.max(0, items.length - visible), i + visible)); }

  const shown = items.slice(start, start + visible);

  return (
    <section className={`${maxW} px-4 mb-4`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        <Link to={`/browse?category=${encodeURIComponent(category)}`} className="text-sm underline">
          Browse more
        </Link>
      </div>

      <div className="relative">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <motion.div key={start} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {shown.map(p => (
              <ProductCard
                key={`${p.id}-${start}`}
                p={p}
                isFav={favIds.has(p.id)}
                onToggleFav={() => { onToggleFav(p.id); toasts.push(favIds.has(p.id) ? "Removed from favorites" : "Added to favorites"); }}
                onAdd={() => { onAdd(p.id); toasts.push("Added to cart"); }}
              />
            ))}
          </motion.div>
        )}

        {!loading && items.length > visible && (
          <>
            <button
              onClick={prev}
              className="absolute -left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow hover:shadow-md border hover:bg-black hover:text-white hover:border-b-gray-400"
              title="Previous" disabled={start === 0}
            >
              <FiChevronLeft />
            </button>
            <button
              onClick={next}
              className="absolute -right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white shadow hover:shadow-md border hover:bg-black hover:text-white hover:border-b-gray-400"
              title="Next" disabled={start + visible >= items.length}
            >
              <FiChevronRight />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export default function Home({ favIds, onToggleFav, onAdd, toasts }) {
  const sections = [
    { title: "Men's Corner", category: "men's clothing" },
    { title: "Jewelry", category: "jewelery" },
    { title: "Electronics", category: "electronics" },
    { title: "Women's Style", category: "women's clothing" },
    { title: "Furniture", category: "furniture" },
  ];
  return (
    <div className="bg-zinc-50">
      {sections.map(s => (
        <SectionCarousel
          key={s.category}
          title={s.title} category={s.category}
          favIds={favIds} onToggleFav={onToggleFav} onAdd={onAdd} toasts={toasts}
        />
      ))}
    </div>
  );
}
