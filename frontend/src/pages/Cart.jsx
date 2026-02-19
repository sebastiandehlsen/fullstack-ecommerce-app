import { FiTrash2 } from "react-icons/fi";
import { api } from "../api";
import { btnGhost, cardCls, maxW } from "../lib/ui";

export default function CartPage({ cartItems, setCartItems, toasts }) {
  const total = cartItems.reduce((sum, r) => sum + (r.product?.price || 0) * r.qty, 0);

  async function updateQty(row, qty) {
    try {
      const r = await api.patch(`/cart/${row.id}`, { qty });
      setCartItems(prev => prev.map(x => x.id === row.id ? { ...x, qty: r.data.qty } : x));
    } catch { toasts.push("Kunne ikke opdatere antal.", "error"); }
  }
  async function removeRow(row) {
    try {
      await api.delete(`/cart/${row.id}`);
      setCartItems(prev => prev.filter(x => x.id !== row.id));
      toasts.push("Removed from cart");
    } catch { toasts.push("Kunne ikke fjerne fra kurv.", "error"); }
  }

  if (!cartItems.length) return <div className={`px-4 ${maxW}`}>Kurven er tom.</div>;

  return (
    <div className={`px-4 ${maxW}`}>
      <h1 className="text-2xl font-bold mb-4">Cart</h1>
      <div className="space-y-3">
        {cartItems.map(row => (
          <div key={row.id} className={`${cardCls} border p-3 flex items-center gap-4`}>
            {row.product && <img src={row.product.image} alt={row.product.title} className="h-12 w-12 object-contain" />}
            <div className="flex-1">
              <div className="font-medium">{row.product ? row.product.title : `Product #${row.product_id}`}</div>
              <div className="text-sm text-gray-500">${row.product?.price?.toFixed(2) ?? "-"}</div>
            </div>
            <div className="flex items-center gap-2">
              <button className={`${btnGhost} p-12 rounded-3xl h-12 w-12 hover:bg-gray-300`} onClick={() => updateQty(row, Math.max(1, row.qty - 1))}>-</button>
              <div className="w-10 text-center">{row.qty}</div>
              <button className={`${btnGhost} p-4 rounded-3xl h-12 w-12 hover:bg-gray-300`} onClick={() => updateQty(row, row.qty + 1)}>+</button>
            </div>
            <div className="w-24 text-right font-semibold">${((row.product?.price || 0) * row.qty).toFixed(2)}</div>
            <button className="ml-3 text-red-600 hover:text-red-700" onClick={() => removeRow(row)} title="Remove">
              <FiTrash2 />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-6 text-right text-xl font-bold">Total: ${total.toFixed(2)}</div>
      <div className="mt-2 text-right">
        <a
          href="/api/cart/export.csv"
          target="_blank"
          rel="noreferrer"
          className="inline-block px-3 py-1.5 rounded-2xl border hover:shadow"
        >
          Export CSV
        </a>
      </div>
    </div>
  );
}
