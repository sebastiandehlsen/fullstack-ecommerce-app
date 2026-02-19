import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiHeart } from "react-icons/fi";
import { btnGhost, btnPrimary, cardCls, scaleTap } from "../lib/ui";

export default function ProductCard({ p, isFav, onToggleFav, onAdd }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={`${cardCls} p-4 flex flex-col`}
    >
      <Link to={`/product/${p.id}`} className="block overflow-hidden rounded-xl">
        <motion.img
          src={p.image}
          alt={p.title}
          className="w-full aspect-4/3 object-contain bg-white"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 220, damping: 18 }}
        />
      </Link>
      <Link to={`/product/${p.id}`} className="font-medium hover:underline line-clamp-2 mt-3">
        {p.title}
      </Link>
      <div className="text-sm text-gray-500">{p.category}</div>
      <div className="mt-auto flex items-center justify-between pt-3">
        <div className="text-lg font-semibold">${p.price.toFixed(2)}</div>
        <div className="flex gap-2">
          <motion.button
            {...scaleTap}
            onClick={onToggleFav}
            className={`${btnGhost} ${isFav ? "bg-black text-white" : ""}`}
            title={isFav ? "Unfavorite" : "Favorite"}
          >
            <FiHeart />
          </motion.button>
          <motion.button {...scaleTap} onClick={onAdd} className={btnPrimary}>
            Add
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
