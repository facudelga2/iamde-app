// frontend/src/app/grades/page.js
"use client";

import { useEffect, useState } from "react";
import { apiFetch, getBackendBase } from "../../lib/api";

export default function GradesPage() {
  const [careers, setCareers] = useState([]);
  const [banner, setBanner] = useState(null);

  async function load() {
    try {
      setBanner(null);
      const data = await apiFetch("/careers"); // GET /careers
      setCareers(Array.isArray(data) ? data : []);
    } catch (e) {
      const text =
        e?.message === "Next (HTML 404)"
          ? "La ruta /careers está pegando al Next (404 HTML). Revisá NEXT_PUBLIC_API_URL o el path del backend."
          : e?.message || "Error";
      setBanner({
        type: "error",
        text: text.includes("Failed to fetch")
          ? `Failed to fetch (¿API levantada en ${getBackendBase()}?)`
          : text,
      });
      setCareers([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold mb-4">Notas</h1>

      {banner && (
        <div
          className={`mb-4 border rounded px-3 py-2 ${
            banner.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          {banner.text}
        </div>
      )}

      {careers.length === 0 ? (
        <p className="text-sm text-gray-500">No hay carreras.</p>
      ) : (
        <ul className="list-disc pl-6 text-sm">
          {careers.map((c) => (
            <li key={c.id}>
              {c.name}{" "}
              <span className="text-gray-500">
                ({c.id})
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
