import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { motion } from "framer-motion";
import { api, qs } from "../api";
import { maxW } from "../lib/ui";
import SkeletonCard from "../components/SkeletonCard";
import ProductCard from "../components/ProductCard";


function GroupSection({ category, sort_by, order, favIds, onToggleFav, onAdd, toasts }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE = 8;

  async function load(reset = false) {
    setLoading(true);
    const r = await api.get(
      `/products${qs({ category, sort_by, order, limit: PAGE, offset: reset ? 0 : offset })}`
    );
    const rows = r.data || [];
    setHasMore(rows.length === PAGE);
    if (reset) {
      setItems(rows);
      setOffset(PAGE);
    } else {
      setItems(prev => [...prev, ...rows]);
      setOffset(prev => prev + PAGE);
    }
    setLoading(false);
  }

  useEffect(() => {
    load(true);

  }, [category, sort_by, order]);

  return (
    <section className={`${maxW} px-4 my-8`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">{category}</h2>
        <Link
          to={`/browse?category=${encodeURIComponent(category)}&sort_by=${sort_by}&order=${order}&grouped=0`}
          className="text-sm underline"
        >
          Browse only this
        </Link>
      </div>

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-sm text-gray-500">No products in this category.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map(p => (
            <ProductCard
              key={p.id}
              p={p}
              isFav={favIds.has(p.id)}
              onToggleFav={() => { onToggleFav(p.id); toasts.push(favIds.has(p.id) ? "Removed from favorites" : "Added to favorites"); }}
              onAdd={() => { onAdd(p.id); toasts.push("Added to cart"); }}
            />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-4">
          <button
            onClick={() => load(false)}
            className="px-3 py-1.5 rounded-2xl border hover:shadow"
            disabled={loading}
          >
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </section>
  );
}


function BrowseHeader({ filters, setFilters, loading, cats }) {
  const [term, setTerm] = useState(filters.q || "");
  useEffect(() => { setTerm(filters.q || ""); }, [filters.q]);
  function submit(e) { e.preventDefault(); setFilters({ ...filters, q: term, offset: 0 }); }

  return (
    <div className={`${maxW} px-4 mt-6 mb-4 space-y-3`}>
      <div className="flex flex-col md:flex-row gap-3 md:items-end">
        <form onSubmit={submit} className="flex-1">
          <label className="block text-sm mb-1">Search</label>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              className="w-full border rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
              placeholder="Search title/description…"
              value={term} onChange={e => setTerm(e.target.value)}
            />
          </div>
        </form>

        <div className="w-full md:w-56">
          <label className="block text-sm mb-1">Sort</label>
          <select
            className="border rounded-xl px-3 py-2 w-full"
            value={`${filters.sort_by || "id"}:${filters.order || "asc"}`}
            onChange={(e) => {
              const [sort_by, order] = e.target.value.split(":");
              setFilters({ ...filters, sort_by, order, offset: 0 });
            }}
          >
            <option value="id:asc">Newest</option>
            <option value="price:asc">Price ↑</option>
            <option value="price:desc">Price ↓</option>
            <option value="title:asc">Title A–Z</option>
            <option value="title:desc">Title Z–A</option>
          </select>
        </div>


        <div className="md:self-end">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.grouped === 1}
              onChange={(e) => setFilters(f => ({ ...f, grouped: e.target.checked ? 1 : 0 }))}
            />
            Group by category
          </label>
        </div>

        <button className="md:self-end w-full md:w-auto px-4 py-2 rounded-2xl bg-black text-white" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </div>


      <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
        {[undefined, ...cats].map(c => {
          const active = (filters.category || "") === (c || "");
          return (
            <button
              key={c || "all"}
              onClick={() =>
                setFilters(f => ({
                  ...f,
                  category: c || undefined,
                  offset: 0,
                  grouped: c ? 0 : 1, 
                }))
              }
              className={`px-3 py-1.5 rounded-full border whitespace-nowrap ${active ? "bg-black text-white" : "bg-white hover:bg-gray-50"}`}
            >
              {c || "All"}
            </button>
          );
        })}
      </div>
    </div>
  );
}


export default function BrowsePage({ favIds, onToggleFav, onAdd, toasts }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cats, setCats] = useState([]);
  const [params] = useSearchParams();
  const navigate = useNavigate();


  const [filters, setFilters] = useState({
    q: params.get("q") || "",
    category: params.get("category") || undefined,
    sort_by: params.get("sort_by") || "id",
    order: params.get("order") || "asc",
    limit: Number(params.get("limit") || 40),
    offset: Number(params.get("offset") || 0),
    grouped: params.get("grouped") === "0" ? 0 : 1,
  });


  useEffect(() => {
    api.get("/categories").then(r => {
      const preferred = ["men's clothing", "jewelery", "electronics", "women's clothing"];
      const received = r.data || [];
      const sorted = [
        ...preferred.filter(c => received.includes(c)),
        ...received.filter(c => !preferred.includes(c)),
      ];
      setCats(sorted);
    });
  }, []);


  useEffect(() => {
    const s = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== null) s.set(k, String(v));
    });
    navigate({ search: s.toString() }, { replace: true });
  }, [filters, navigate]);


  const groupedMode = !filters.q && !filters.category && filters.grouped === 1;


  useEffect(() => {
    if (groupedMode) return;
    let alive = true;
    setLoading(true);
    api.get(`/products${qs(filters)}`)
      .then(r => alive && setItems(r.data))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [filters, groupedMode]);

  return (
    <>
      <BrowseHeader
        filters={filters}
        setFilters={setFilters}
        loading={loading && !groupedMode}
        cats={cats}
      />

      {groupedMode ? (
        <div className="space-y-6">
          {cats.map(c => (
            <GroupSection
              key={c}
              category={c}
              sort_by={filters.sort_by}
              order={filters.order}
              favIds={favIds}
              onToggleFav={onToggleFav}
              onAdd={onAdd}
              toasts={toasts}
            />
          ))}
        </div>
      ) : (
        <div className={`px-4 ${maxW}`}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : items.length === 0 ? (
            <div className="text-sm text-gray-500">No products found.</div>
          ) : (
            <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map(p => (
                <ProductCard
                  key={p.id}
                  p={p}
                  isFav={favIds.has(p.id)}
                  onToggleFav={() => { onToggleFav(p.id); toasts.push(favIds.has(p.id) ? "Removed from favorites" : "Added to favorites"); }}
                  onAdd={() => { onAdd(p.id); toasts.push("Added to cart"); }}
                />
              ))}
            </motion.div>
          )}
        </div>
      )}
    </>
  );
}
