import { useState } from "react";
import { api } from "../api";
import { login as authLogin, clearSession, setSession } from "../lib/auth";

export default function LoginPage() {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [me, setMe] = useState(null);
  const [err, setErr] = useState("");

  async function doLogin(e) {
    e.preventDefault();
    setErr("");
    try {
      // logger ind (gemmer token+user og udsender event til Navbar)
      await authLogin(api, u.trim(), p);
      // hent friske brugerdata
      const r = await api.get("/auth/me");
      setSession(localStorage.getItem("token"), r.data);
      setMe(r.data);
      setP("");
    } catch (e) {
      setErr("Login failed. Check username/password.");
    }
  }

  async function whoAmI() {
    setErr("");
    try {
      const r = await api.get("/auth/me");
      setMe(r.data);
      // hold 'user' i localStorage ajour
      setSession(localStorage.getItem("token"), r.data);
    } catch {
      setMe(null);
      setErr("Not logged in (401).");
    }
  }

  function doLogout() {
    clearSession();         // udsender event -> Navbar toggler
    setMe(null);
    setErr("");
  }

  return (
    <div className="max-w-2xl px-4 mx-auto">
      <h1 className="text-2xl font-bold my-6">Login</h1>

      <form onSubmit={doLogin} className="space-y-3">
        <div>
          <label className="block text-sm mb-1" htmlFor="username">Username</label>
          <input
            id="username"
            className="w-full border rounded-xl px-3 py-2"
            placeholder="username"
            value={u}
            onChange={(e) => setU(e.target.value)}
            autoComplete="username"
          />
        </div>

        <div>
          <label className="block text-sm mb-1" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="w-full border rounded-xl px-3 py-2"
            placeholder="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-full bg-black text-white hover:bg-white hover:text-black border"
        >
          Login
        </button>
      </form>

      <div className="flex gap-2 mt-4">
        <button
          className="border rounded-full px-3 py-1 hover:bg-black hover:text-white transition"
          onClick={whoAmI}
        >
          Who am I?
        </button>
        <button
          className="border rounded-full px-3 py-1 hover:bg-black hover:text-white transition"
          onClick={doLogout}
        >
          Logout
        </button>
      </div>

      {err && (
        <div className="mt-4 text-sm text-red-600">
          {err}
        </div>
      )}

      {me && (
        <pre className="mt-4 p-3 rounded-xl bg-white border text-sm overflow-x-auto">
{JSON.stringify(me, null, 2)}
        </pre>
      )}
    </div>
  );
}
