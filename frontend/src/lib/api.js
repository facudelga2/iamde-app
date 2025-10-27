// frontend/src/lib/api.js

// BASE DEL BACKEND
// Usa NEXT_PUBLIC_API_URL si existe (por ej: http://localhost:4000/api)
// Si no existe, fallback a http://localhost:4000/api
export function getBackendBase() {
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "");
  }
  return "http://localhost:4000/api"; // <-- AJUSTÁ ESTE PUERTO SI TU BACKEND USA OTRO
}

// lee token guardado en localStorage (si hay navegador)
function getToken() {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("token") || null;
  } catch {
    return null;
  }
}

// helper principal para llamar al backend
// path ej: "/exams", "/login", "/careers"
export async function apiFetch(path, opts = {}) {
  const base = getBackendBase();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const fetchOptions = {
    method: opts.method || "GET",
    headers,
  };

  if (opts.body) {
    fetchOptions.body = JSON.stringify(opts.body);
  }

  let res;
  try {
    res = await fetch(url, fetchOptions);
  } catch (err) {
    // esto cubre "TypeError: Failed to fetch" cuando el server no responde
    throw new Error("Failed to fetch");
  }

  // si el backend devolvió HTML (ej: nos pegamos al Next por error y vino el 404 de Next)
  const contentType = res.headers.get("content-type") || "";
  const isJSON = contentType.includes("application/json");

  if (!isJSON) {
    // leemos el texto igual para debug
    const htmlText = await res.text();
    // tiramos error más claro
    throw new Error(
      res.status === 404
        ? "Next (HTML 404)"
        : `Respuesta no JSON (${res.status})`
    );
  }

  const data = await res.json();

  if (!res.ok) {
    // backend nos mandó { error: "Token faltante" } u otro mensaje
    const msg =
      (data && (data.error || data.message)) ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}
