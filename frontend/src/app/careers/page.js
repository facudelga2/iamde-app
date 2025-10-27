"use client";

import { useEffect, useState } from "react";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export default function CareersPage() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`${API}/api/careers`, { cache: "no-store" });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Error cargando carreras:", e);
      setErr("No se pudo obtener la lista");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addCareer = async () => {
    setErr("");
    if (!name.trim()) { setErr("El nombre es obligatorio"); return; }
    try {
      const res = await fetch(`${API}/api/careers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data?.error || "Error creando carrera");
        return;
      }
      setName("");
      setDescription("");
      await load();
    } catch (e) {
      console.error("Error creando carrera:", e);
      setErr("Error creando carrera");
    }
  };

  const del = async (id) => {
    setErr("");
    try {
      const res = await fetch(`${API}/api/careers/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErr(data?.error || "Error eliminando carrera");
        return;
      }
      await load();
    } catch (e) {
      console.error("Error eliminando carrera:", e);
      setErr("Error eliminando carrera");
    }
  };

  return (
    <Protected>
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">Carreras</h1>

        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Nombre de la carrera</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tecnicatura en Sistemas"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Descripción (opcional)</label>
              <input
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Breve descripción"
              />
            </div>
          </div>

          <div className="mt-4">
            <button className="btn btn-primary" onClick={addCareer}>Agregar</button>
          </div>

          {err && <div className="mt-4 p-3 bg-red-100 rounded">{err}</div>}
        </div>

        <div className="card">
          <h2 className="text-lg font-medium mb-3">Listado</h2>
          {loading ? (
            <p>Cargando...</p>
          ) : rows.length === 0 ? (
            <p>No hay carreras cargadas.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((c) => (
                <li key={c.id} className="flex items-center justify-between border rounded-xl2 px-3 py-2">
                  <div>
                    <div className="font-medium">{c.name}</div>
                    {c.description ? (
                      <div className="text-sm text-gray-600">{c.description}</div>
                    ) : null}
                  </div>
                  <button className="btn" onClick={() => del(c.id)}>Eliminar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Protected>
  );
}
