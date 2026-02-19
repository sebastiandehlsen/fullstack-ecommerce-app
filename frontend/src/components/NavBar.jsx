import { Link, useNavigate } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiUser } from "react-icons/fi";
import { maxW } from "../lib/ui";
import { useEffect, useState } from "react";
import { AUTH_EVENT, getUser, logout as authLogout } from "../lib/auth";

function Badge({ count }) {
  return (
    <span className="ml-2 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-black text-white text-xs">
      {count}
    </span>
  );
}

export default function Navbar({ cartCount, favCount }) {
  const [user, setUser] = useState(getUser());
  const navigate = useNavigate();

  useEffect(() => {
    const onChange = () => setUser(getUser());
    window.addEventListener(AUTH_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(AUTH_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  function handleLogout() {
    authLogout();
    navigate("/login");
  }

  return (
    <nav className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b">
      <div className={`${maxW} px-4 py-3 flex items-center gap-6`}>
        <Link to="/" className="font-semibold text-lg">FTP Shop</Link>

        <div className="flex items-center gap-4 text-sm flex-1">
          <Link to="/browse" className="hover:underline">Browse</Link>
          <Link to="/my-products" className="hover:underline">My products</Link>
          <Link to="/favorites" className="flex items-center gap-1 hover:underline">
            <FiHeart /> Favorites <Badge count={favCount} />
          </Link>
          <Link to="/cart" className="flex items-center gap-1 hover:underline">
            <FiShoppingCart /> Cart <Badge count={cartCount} />
          </Link>
        </div>

        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="text-gray-700 flex items-center gap-1">
                <FiUser /> {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1 hover:underline transition"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1 hover:underline transition"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
