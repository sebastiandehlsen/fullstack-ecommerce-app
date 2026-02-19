import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../api";
import { btnGhost, btnPrimary, maxW } from "../lib/ui";
import { FiHeart } from "react-icons/fi";


function StarRating({ rate = 0, count = 0, size = "text-base" }) {
  const pct = Math.max(0, Math.min(100, (rate / 5) * 100));
  return (
    <div className="flex items-center gap-2">
      <div className={`relative ${size}`} aria-label={`Rating ${rate} of 5`}>

        <div className="text-gray-300 select-none leading-none">★★★★★</div>

        <div
          className="absolute inset-0 overflow-hidden leading-none"
          style={{ width: `${pct}%` }}
        >
          <div className="text-yellow-500 select-none">★★★★★</div>
        </div>
      </div>
      <span className="text-sm text-gray-600">({count})</span>
    </div>
  );
}

export default function ProductDetail({ onAdd, onToggleFav, favIds, toasts }) {
  const { id } = useParams();
  const pid = Number(id);
  const [p, setP] = useState(null);

  useEffect(() => {
    let alive = true;
    api.get(`/products/${pid}`).then(r => alive && setP(r.data));
    return () => { alive = false; };
  }, [pid]);

  if (!p) return <div className={`px-4 ${maxW}`}>Loading…</div>;
  const isFav = favIds.has(pid);


  const rate = Number(p?.rating?.rate ?? 0);
  const count = Number(p?.rating?.count ?? 0);

  return (
    <div className={`px-4 ${maxW} grid grid-cols-1 md:grid-cols-2 gap-8`}>
      <motion.img
        src={p.image}
        alt={p.title}
        className="w-full h-80 object-contain bg-white rounded-2xl shadow p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      <div>
        <h1 className="text-2xl font-bold mb-2">{p.title}</h1>


        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-gray-600">{p.category}</span>
          <span className="text-gray-300">•</span>
          <div className="flex items-center gap-2">
            <StarRating rate={rate} count={count} />
            <span className="text-sm text-gray-600">{rate.toFixed(1)}/5</span>
          </div>
        </div>

        <div className="text-xl font-semibold mb-4">${p.price.toFixed(2)}</div>
        <p className="mb-6 leading-relaxed">{p.description}</p>

        <div className="flex gap-3">
          <button
            onClick={() => {
              onToggleFav(pid);
              toasts.push(isFav ? "Removed from favorites" : "Added to favorites");
            }}
            className={`${btnGhost} ${isFav ? "bg-black text-white" : ""}`}
          >
            <FiHeart className="mr-2" /> {isFav ? "Favorit" : "Tilføj favorit"}
          </button>
          <button
            onClick={() => { onAdd(pid); toasts.push("Added to cart"); }}
            className={btnPrimary}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
