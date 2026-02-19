import { useEffect, useState } from "react";
import { api, qs } from "../api";

const btn = "px-3 py-1.5 rounded-2xl transition shadow-sm hover:shadow";
const btnPrimary = `${btn} bg-black text-white`;
const btnGhost = `${btn} border`;

function ProductRow({ p, onUpdated, onDeleted }) {
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    title: p.title,
    price: p.price,
    category: p.category,
    image: p.image,
    description: p.description
  });

  async function save() {
    try {
      await api.put(`/products/${p.id}`, { ...form, price: Number(form.price || 0) });
      onUpdated();
      setEdit(false);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 403) alert("Kun egne (custom) produkter kan redigeres/slettes.");
      else alert("Kunne ikke gemme ændringer (netværk/validering).");
    }
  }

  async function remove() {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${p.id}`);
      onDeleted();
    } catch {
      alert("Kunne ikke slette produktet.");
    }
  }

  async function duplicate() {
    try {
      await api.post("/products", {
        title: p.title,
        price: p.price,
        description: p.description,
        category: p.category,
        image: p.image,
      });
      onUpdated();
      alert("Kopi oprettet. Du kan nu redigere din egen version.");
    } catch {
      alert("Kunne ikke duplikere produktet.");
    }
  }


  if (!p.is_custom && !edit) {
    return (
      <div className="rounded-xl border p-4 flex gap-4 items-center bg-white">
        <img src={p.image} alt={p.title} className="h-12 w-12 object-contain" />
        <div className="flex-1">
          <div className="font-medium">{p.title}</div>
          <div className="text-sm text-gray-500">
            {p.category} — ${p.price.toFixed(2)}
          </div>
        </div>
        <button className={btnGhost} onClick={duplicate}>Duplicate</button>
      </div>
    );
  }


  if (!edit) {
    return (
      <div className="rounded-xl border p-4 flex gap-4 items-center bg-white">
        <img src={p.image} alt={p.title} className="h-12 w-12 object-contain" />
        <div className="flex-1">
          <div className="font-medium">{p.title}</div>
          <div className="text-sm text-gray-500">
            {p.category} — ${p.price.toFixed(2)}
          </div>
        </div>
        <button className={btnGhost} onClick={() => setEdit(true)}>Edit</button>
        <button className="text-red-600 ml-2" onClick={remove}>Delete</button>
      </div>
    );
  }


  return (
    <div className="rounded-xl border p-4 bg-white space-y-2">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Title
          <input className="w-full border rounded-xl px-3 py-2"
                 value={form.title}
                 onChange={e => setForm({ ...form, title: e.target.value })}/>
        </label>
        <label className="text-sm">Price
          <input type="number" step="0.01"
                 className="w-full border rounded-xl px-3 py-2"
                 value={form.price}
                 onChange={e => setForm({ ...form, price: Number(e.target.value || 0) })}/>
        </label>
        <label className="text-sm col-span-2">Category
          <input className="w-full border rounded-xl px-3 py-2"
                 value={form.category}
                 onChange={e => setForm({ ...form, category: e.target.value })}/>
        </label>
        <label className="text-sm col-span-2">Image URL
          <input className="w-full border rounded-xl px-3 py-2"
                 value={form.image}
                 onChange={e => setForm({ ...form, image: e.target.value })}/>
        </label>
        <label className="text-sm col-span-2">Description
          <textarea rows={3} className="w-full border rounded-xl px-3 py-2"
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}/>
        </label>
      </div>
      <div className="flex gap-2">
        <button className={btnPrimary} onClick={save}>Save</button>
        <button className={btnGhost} onClick={() => setEdit(false)}>Cancel</button>
      </div>
    </div>
  );
}

export default function MyProducts() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ title: "", price: "", description: "", category: "", image: "" });
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  async function load() {
    setLoading(true);
    const params = showAll
      ? { sort_by: "id", order: "desc", limit: 100 }
      : { is_custom: 1, sort_by: "id", order: "desc", limit: 100 };
    const r = await api.get(`/products${qs(params)}`);
    setRows(r.data);
    setLoading(false);
  }
  useEffect(() => { load(); }, [showAll]);

  async function create(e) {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price || 0) };
    if (!payload.title || !payload.image) { alert("Title & image required"); return; }
    await api.post("/products", payload);
    setForm({ title: "", price: "", description: "", category: "", image: "" });
    load();
  }

  return (
    <div className="px-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold my-4">My Products</h1>

      <form onSubmit={create} className="rounded-2xl border bg-white p-4 space-y-3 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Title
            <input className="w-full border rounded-xl px-3 py-2"
                   value={form.title}
                   onChange={e => setForm({ ...form, title: e.target.value })}/>
          </label>
          <label className="text-sm">Price
            <input type="number" step="0.01" className="w-full border rounded-xl px-3 py-2"
                   value={form.price}
                   onChange={e => setForm({ ...form, price: e.target.value })}/>
          </label>
          <label className="text-sm col-span-2">Category
            <input className="w-full border rounded-xl px-3 py-2"
                   value={form.category}
                   onChange={e => setForm({ ...form, category: e.target.value })}/>
          </label>
          <label className="text-sm col-span-2">Image URL
            <input className="w-full border rounded-xl px-3 py-2"
                   value={form.image}
                   onChange={e => setForm({ ...form, image: e.target.value })}/>
          </label>
          <label className="text-sm col-span-2">Description
            <textarea rows={3} className="w-full border rounded-xl px-3 py-2"
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}/>
          </label>
        </div>
        <button className={btnPrimary}>Create product</button>
      </form>

      <div className="flex items-center gap-2 mb-3">
        <input id="showall" type="checkbox" checked={showAll}
               onChange={e => setShowAll(e.target.checked)} />
        <label htmlFor="showall" className="text-sm select-none">
          Show all products (read-only for FakeStore)
        </label>
      </div>

      {loading ? (
        <div>Loading…</div>
      ) : rows.length === 0 ? (
        <div>No products.</div>
      ) : (
        <div className="space-y-3">
          {rows.map(p => (
            <ProductRow key={p.id} p={p} onUpdated={load} onDeleted={load} />
          ))}
        </div>
      )}
    </div>
  );
}
