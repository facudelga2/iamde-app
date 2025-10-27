"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";

export default function GradesPage() {
  // TODO: hacer selector de examen en la UI
  const [examId] = useState(1);

  const [rows, setRows] = useState([]);
  const [banner, setBanner] = useState(null); // {type:"error"|"ok", text:string}
  const [loading, setLoading] = useState(false);

  async function loadGrades() {
    setLoading(true);
    try {
      const data = await apiFetch(`/grades?exam_id=${examId}`);
      setRows(
        (data || []).map((r) => ({
          ...r,
          _grade: r.grade ?? "",
          _condition: r.condition ?? "",
        }))
      );
      setBanner(null);
    } catch (e) {
      console.error("grades:", e.message);
      const text =
        e.message === "Token faltante"
          ? "Iniciá sesión de nuevo (token faltante)."
          : e.message.includes("Next (HTML 404)")
          ? "La ruta /grades está pegando al Next (checkeá NEXT_PUBLIC_API_URL)."
          : "No se pudieron cargar las notas.";
      setBanner({ type: "error", text });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId]);

  async function saveRow(idx, { lock = false } = {}) {
    const row = rows[idx];
    try {
      const body = {
        exam_id: examId,
        student_id: row.student_id,
        grade: row._grade === "" ? null : row._grade,
        condition: row._condition === "" ? null : row._condition,
        lock,
      };
      const updated = await apiFetch(`/grades`, {
        method: "POST",
        body,
      });

      // merge respuesta (grade/condition/locked)
      const newRows = [...rows];
      newRows[idx] = {
        ...row,
        grade: updated.grade ?? row.grade,
        condition: updated.condition ?? row.condition,
        locked: updated.locked ?? row.locked,
        _grade: updated.grade ?? row._grade,
        _condition: updated.condition ?? row._condition,
      };
      setRows(newRows);
      setBanner({ type: "ok", text: lock ? "Nota bloqueada" : "Guardado" });
    } catch (e) {
      console.error("save grade:", e.message);
      const text =
        e.message === "Token faltante"
          ? "Iniciá sesión de nuevo (token faltante)."
          : e.message === "La nota ya estaba bloqueada"
          ? "Esta nota ya estaba bloqueada, no se puede modificar."
          : "No se pudo guardar la nota.";
      setBanner({ type: "error", text });
    }
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-6">
      <header className="mb-6">
        <h1 className="text-xl font-semibold text-gray-800">Notas</h1>
        <p className="text-sm text-gray-500">
          Registro de calificaciones para el examen #{examId}.
        </p>
      </header>

      {banner && (
        <div
          className={`mb-4 rounded p-3 text-sm ${
            banner.type === "error"
              ? "bg-red-100 text-red-700 border border-red-300"
              : "bg-green-100 text-green-700 border border-green-300"
          }`}
        >
          {banner.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow border overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="text-left px-4 py-3">Alumno</th>
              <th className="text-left px-4 py-3">DNI</th>
              <th className="text-left px-4 py-3">Nota</th>
              <th className="text-left px-4 py-3">Condición</th>
              <th className="text-left px-4 py-3">Estado</th>
              <th className="text-left px-4 py-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {!loading && rows.length === 0 && (
              <tr>
                <td
                  className="px-4 py-4 text-gray-500 text-center"
                  colSpan={6}
                >
                  No hay alumnos para este examen.
                </td>
              </tr>
            )}

            {rows.map((r, idx) => (
              <tr
                key={r.student_id}
                className="border-t hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 font-medium text-gray-800">
                  {r.last_name}, {r.first_name}
                </td>
                <td className="px-4 py-3 text-gray-700">{r.dni}</td>

                <td className="px-4 py-3">
                  <input
                    type="number"
                    disabled={r.locked}
                    className="w-16 border rounded px-2 py-1 text-sm"
                    value={r._grade}
                    onChange={(e) => {
                      const val = e.target.value;
                      const newRows = [...rows];
                      newRows[idx]._grade = val;
                      setRows(newRows);
                    }}
                  />
                </td>

                <td className="px-4 py-3">
                  <input
                    type="text"
                    disabled={r.locked}
                    className="w-28 border rounded px-2 py-1 text-sm"
                    placeholder="Regular / Libre…"
                    value={r._condition}
                    onChange={(e) => {
                      const val = e.target.value;
                      const newRows = [...rows];
                      newRows[idx]._condition = val;
                      setRows(newRows);
                    }}
                  />
                </td>

                <td className="px-4 py-3 text-gray-700">
                  {r.locked ? (
                    <span className="text-red-600 font-semibold">
                      BLOQUEADA
                    </span>
                  ) : (
                    <span className="text-green-600 font-semibold">
                      Editable
                    </span>
                  )}
                </td>

                <td className="px-4 py-3 space-x-2">
                  <button
                    disabled={r.locked}
                    className="bg-iamde-primary text-white text-xs px-3 py-1 rounded shadow hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={() => saveRow(idx, { lock: false })}
                  >
                    Guardar
                  </button>

                  <button
                    disabled={r.locked}
                    className="bg-gray-800 text-white text-xs px-3 py-1 rounded shadow hover:bg-black disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={() => saveRow(idx, { lock: true })}
                  >
                    Cerrar Nota
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* botón recargar por si algo falló */}
      <div className="mt-4">
        <button
          className="text-xs text-gray-600 underline"
          onClick={loadGrades}
        >
          Recargar
        </button>
      </div>
    </section>
  );
}
