// src/App.jsx
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { api } from "./api";

import Navbar from "./components/NavBar";
import Toasts from "./components/Toasts";
import { useToasts } from "./hooks/useToasts";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import BrowsePage from "./pages/Browse";
import FavoritesPage from "./pages/Favorites";
import CartPage from "./pages/Cart";
import ProductDetail from "./pages/ProductDetail";
import MyProducts from "./pages/MyProducts";


import Login from "./pages/Login";

export default function App() {
  const [favIds, setFavIds] = useState(new Set());
  const [cartItems, setCartItems] = useState([]);
  const [productsById, setProductsById] = useState({});
  const toasts = useToasts();

  useEffect(() => {
    (async () => {
      const [prods, favs, cart] = await Promise.all([
        api.get("/products"),
        api.get("/favorites"),
        api.get("/cart/detail"),
      ]);
      const map = {};
      prods.data.forEach((p) => {
        map[p.id] = p;
      });
      setProductsById(map);
      setFavIds(new Set(favs.data.map((f) => f.product_id)));
      setCartItems(cart.data);
    })();
  }, []);

  const cartCount = cartItems.length;
  const favCount = favIds.size;


  async function ensureProductLoaded(id) {
    if (!productsById[id]) {
      const r = await api.get(`/products/${id}`);
      const prod = r.data;
      setProductsById((prev) => ({ ...prev, [prod.id]: prod }));
      return prod;
    }
    return productsById[id];
  }

  async function addToCart(productId) {
    try {

      const prod = await ensureProductLoaded(productId);
      const r = await api.post("/cart", { product_id: productId, qty: 1 });
      setCartItems((prev) => [
        ...prev,
        { id: r.data.id, product_id: productId, qty: 1, product: prod },
      ]);
    } catch {
      toasts.push("Kunne ikke lægge i kurv.", "error");
    }
  }

  async function toggleFav(productId) {
    try {
      if (favIds.has(productId)) {
        await api.delete(`/favorites/${productId}`);
        setFavIds((prev) => {
          const s = new Set(prev);
          s.delete(productId);
          return s;
        });
      } else {

        await ensureProductLoaded(productId);
        await api.post("/favorites", { product_id: productId });
        setFavIds((prev) => new Set(prev).add(productId));
      }
    } catch {
      toasts.push("Kunne ikke opdatere favorit.", "error");
    }
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-zinc-50">
        <Navbar cartCount={cartCount} favCount={favCount} />
        <Toasts items={toasts.toasts} />
        <div className="flex-1"></div>

        <Routes>
          <Route
            path="/"
            element={
              <Home
                favIds={favIds}
                onToggleFav={toggleFav}
                onAdd={addToCart}
                toasts={toasts}
              />
            }
          />
          <Route
            path="/browse"
            element={
              <BrowsePage
                favIds={favIds}
                onToggleFav={toggleFav}
                onAdd={addToCart}
                toasts={toasts}
              />
            }
          />
          <Route path="/my-products" element={<MyProducts />} />

          <Route path="/login" element={<Login />} />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                favIds={favIds}
                productsById={productsById}
                onToggleFav={toggleFav}
                onAdd={addToCart}
                toasts={toasts}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <CartPage
                cartItems={cartItems}
                setCartItems={setCartItems}
                toasts={toasts}
              />
            }
          />
          <Route
            path="/product/:id"
            element={
              <ProductDetail
                onAdd={addToCart}
                onToggleFav={toggleFav}
                favIds={favIds}
                toasts={toasts}
              />
            }
          />
        </Routes>
      </div>
      <Footer />
    </BrowserRouter>
  );
}
