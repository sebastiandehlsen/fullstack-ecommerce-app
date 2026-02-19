export const AUTH_EVENT = "auth:changed";

export function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export function setSession(token, user) {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event(AUTH_EVENT));
}

// Convenience wrappers (valgfrit)
export async function login(api, username, password) {
  const r = await api.post("/auth/login", { username, password });
  const { token, user } = r.data;
  setSession(token, user);
  return { token, user };
}

export function logout() {
  clearSession();
}
