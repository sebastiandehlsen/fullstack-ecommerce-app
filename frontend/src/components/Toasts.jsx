import { AnimatePresence, motion } from "framer-motion";

export default function Toasts({ items }) {
  return (
    <div className="fixed z-50 top-3 right-3 space-y-2">
      <AnimatePresence>
        {items.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`px-3 py-2 rounded-xl text-sm shadow ${
              t.type === "error" ? "bg-red-600 text-white" : "bg-black text-white"
            }`}
          >
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
