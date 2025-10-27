// frontend/src/lib/auth.js
// manejo del token + usuario logueado

export function setAuth({ token, user }) {
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem("token", token);
    if (user) localStorage.setItem("user", JSON.stringify(user));
  } catch (_) {}
}

export function getUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  } catch (_) {}
}
