import { FiGithub, FiMail, FiHeart } from "react-icons/fi";
import { maxW } from "../lib/ui";

export default function Footer() {
  const year = new Date().getFullYear();

  function onSubscribe(e) {
    e.preventDefault();
  }

  return (
    <footer className="border-t bg-white mt-14">
      <div className={`${maxW} px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8`}>
        {/* Brand */}
        <div>
          <div className="text-lg font-semibold">FTP Shop</div>
          <p className="text-sm text-gray-500 mt-2">
            Fake Store API + Flask - 
            <br />
            SQLAlchemy & React 
            <br />
            First time project
          </p>
        </div>

        {/* Shop links */}
        <div>
          <div className="font-medium mb-2">Shop</div>
          <ul className="space-y-2 text-sm text-gray-700">
            <li><a className="hover:underline" href="/browse">Browse</a></li>
            <li><a className="hover:underline" href="/favorites">Favorites</a></li>
            <li><a className="hover:underline" href="/cart">Cart</a></li>
            <li><a className="hover:underline" href="/my-products">My products</a></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <div className="font-medium mb-2">Resources</div>
          <ul className="space-y-2 text-sm text-gray-700">
            <li><a className="hover:underline" href="/api/health" target="_blank" rel="noreferrer">API health</a></li>
            <li><a className="hover:underline" href="https://fakestoreapi.com/" target="_blank" rel="noreferrer">Fake Store API</a></li>
            <li><a className="hover:underline" href="#" onClick={e => e.preventDefault()}>Docs (coming)</a></li>
          </ul>
        </div>

        {/* Newsletter - Submit / Placeholder for looks */}
        <div>
          <div className="font-medium mb-2">Newsletter</div>
          <p className="text-sm text-gray-500 mb-3">Get updates on new demos.</p>
          <form onSubmit={onSubscribe} className="flex gap-2">
            <input
              
              type="email"
              required
              placeholder="your@email.com"
              className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 focus:text-gray-500"
            />
            <button
              className="px-3 py-2 rounded-xl bg-black text-white text-sm"
              type="submit"
              title="Subscribe (placeholder)"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      {/* Place Holder Menu */}
      <div className="border-t">
        <div className={`${maxW} px-4 py-4 text-xs text-gray-500 flex items-center justify-between`}>
          <span>© {year} FTP Shop — First Time Project — PythonShop</span>
          <div className="flex items-center gap-4">
            <a href="#" onClick={e => e.preventDefault()} aria-label="Email" className="hover:text-gray-700">
              <FiMail />
            </a>
            <a href="#" onClick={e => e.preventDefault()} aria-label="GitHub" className="hover:text-gray-700">
              <FiGithub />
            </a>
            <span className="inline-flex items-center gap-1">
              <FiHeart className="text-red-500" /> Thanks for visiting
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
