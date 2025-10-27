// frontend/src/app/exams/page.js
"use client";

import { useEffect, useState } from "react";
import { apiFetch, getBackendBase } from "../../lib/api";

const EXAM_TYPES = [
  { value: "PARCIAL", label: "Parcial" },
  { value: "RECUPERATORIO", label: "Recuperatorio" },
  { value: "FINAL", label: "Final" },
  { value: "FINAL_INTEGRADOR", label: "Final integrador" },
];

export default function ExamsPage() {
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState(""); // yyyy-mm-dd
  const [type, setType] = useState("PARCIAL");
  const [msg, setMsg] = useState(null);

  async function load() {
    try {
      setMsg(null);
      const data = await apiFetch("/exams"); // GET /exams
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      const text =
        e?.message === "Next (HTML 404)"
          ? "La ruta /exams está pegando al Next (404 HTML). Revisá NEXT_PUBLIC_API_URL o el path del backend."
          : e?.message || "Error";
      setMsg({
        type: "error",
        text: text.includes("Failed to fetch")
          ? `Failed to fetch (¿API levantada en ${getBackendBase()}?)`
          : text,
      });
      setList([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createExam(ev) {
    ev.preventDefault();
    if (!name || !date) {
      setMsg({ type: "error", text: "Completá nombre y fecha." });
      return;
    }

    try {
      setMsg(null);
      await apiFetch("/exams", {
        method: "POST",
        body: {
          name,
          date,
          type,
        },
      });

      setName("");
      setDate("");
      setType("PARCIAL");

      await load();
      setMsg({ type: "ok", text: "Examen creado." });
    } catch (e) {
      const text = e?.message || "Error al crear examen";
      setMsg({ type: "error", text });
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold mb-4">Exámenes</h1>

      {msg && (
        <div
          className={`mb-4 border rounded px-3 py-2 ${
            msg.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <form
        onSubmit={createExam}
        className="flex flex-wrap gap-2 items-center mb-6"
      >
        <input
          className="border rounded px-3 py-2 w-64"
          placeholder="Nombre del examen"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="date"
          className="border rounded px-3 py-2"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <select
          className="border rounded px-3 py-2"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {EXAM_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <button
          className="border rounded px-3 py-2 hover:bg-gray-50"
          type="submit"
        >
          Crear
        </button>
      </form>

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">No hay exámenes.</p>
      ) : (
        <div className="border rounded">
          <div className="grid grid-cols-4 px-3 py-2 border-b text-sm font-medium bg-gray-50">
            <div>Nombre</div>
            <div>Fecha</div>
            <div>Tipo</div>
            <div>ID</div>
          </div>
          {list.map((x) => (
            <div
              key={x.id}
              className="grid grid-cols-4 px-3 py-2 border-b text-sm"
            >
              <div>{x.name}</div>
              <div>{(x.date || "").slice(0, 10)}</div>
              <div>{x.type}</div>
              <div className="text-gray-500">{x.id}</div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
