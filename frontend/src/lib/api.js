// frontend/src/lib/api.js

// Lee la URL base del backend. Asegurate que en .env.local tengas:
// NEXT_PUBLIC_API_URL=http://localhost:4000/api
export function getBackendBase() {
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  }
  return "http://localhost:4000/api"; // fallback por si el env no cargó
}

// saca el token guardado después del login
export function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
}

// helper genérico para llamar al backend SIEMPRE con Authorization
export async function apiFetch(path, { method = "GET", headers = {}, body } = {}) {
  const base = getBackendBase();
  const token = getToken();

  const finalHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${base}${path}`, {
    method,
    headers: finalHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  // si el backend tiró 401 con {error:"Token faltante"} queremos levantar ese mensaje
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const dataErr = await res.json();
      if (dataErr?.error) msg = dataErr.error;
    } catch {
      // capaz vino HTML (404 de Next), devolvemos eso
      const text = await res.text();
      msg = `Next (HTML ${res.status}) ${text.slice(0, 200)}`;
    }
    throw new Error(msg);
  }

  // intento parsear JSON
  return res.json();
}
