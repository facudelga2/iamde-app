"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";

export default function ExamsPage() {
  // TODO: reemplazar esto con el curso seleccionado en la UI
  const [courseId] = useState(1);

  const [exams, setExams] = useState([]);
  const [msg, setMsg] = useState(null); // {type:"error"|"ok",text:string}
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await apiFetch(`/exams?course_id=${courseId}`);
        setExams(data || []);
        setMsg(null);
      } catch (e) {
        console.error("exams:", e.message);
        const text =
          e.message === "Token faltante"
            ? "Iniciá sesión de nuevo (token faltante)."
            : e.message.includes("Next (HTML 404)")
            ? "La ruta /exams está pegando al Next (checkeá NEXT_PUBLIC_API_URL)."
            : "No se pudieron cargar los exámenes.";
        setMsg({ type: "error", text });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [courseId]);

  return (
    <section className="max-w-6xl mx-auto px-4 py-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">Exámenes</h1>
          <p className="text-sm text-gray-500">
            Lista de exámenes para la materia #{courseId}.
          </p>
        </div>

        {/* Botón futuro para crear examen */}
        <button
          className="bg-iamde-primary text-white px-3 py-2 rounded shadow text-sm hover:bg-rose-700"
          onClick={() => {
            alert(
              "Todavía no implementado.\nHay que agregar POST /exams en el backend."
            );
          }}
        >
          + Nuevo examen
        </button>
      </header>

      {msg && (
        <div
          className={`mb-4 rounded p-3 text-sm ${
            msg.type === "error"
              ? "bg-red-100 text-red-700 border border-red-300"
              : "bg-green-100 text-green-700 border border-green-300"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow border overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Título</th>
              <th className="text-left px-4 py-3">Fecha</th>
              <th className="text-left px-4 py-3">Creado</th>
            </tr>
          </thead>
          <tbody>
            {!loading && exams.length === 0 && (
              <tr>
                <td
                  className="px-4 py-4 text-gray-500 text-center"
                  colSpan={4}
                >
                  No hay exámenes para este curso.
                </td>
              </tr>
            )}

            {exams.map((ex) => (
              <tr
                key={ex.id}
                className="border-t hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-gray-800">
                  {/* tipo humano: parcial / recuperatorio / final */}
                  {ex.type ?? "-"}
                </td>
                <td className="px-4 py-3 text-gray-700">{ex.title}</td>
                <td className="px-4 py-3 text-gray-700">
                  {ex.date ? new Date(ex.date).toLocaleDateString() : "-"}
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {ex.created_at
                    ? new Date(ex.created_at).toLocaleString()
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
