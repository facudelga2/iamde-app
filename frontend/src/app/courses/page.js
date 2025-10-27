"use client";

import { useEffect, useMemo, useState } from "react";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export default function CoursesPage() {
  // Catálogo
  const [careers, setCareers] = useState([]);
  const [coursesByCareer, setCoursesByCareer] = useState({});

  // UI
  const [activeCareerId, setActiveCareerId] = useState(null);
  const [careerSearch, setCareerSearch] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  // -------------------- DATA LOAD --------------------
  const loadAll = async () => {
    setMsg({ type: "", text: "" });
    try {
      const carRes = await fetch(`${API}/api/careers`);
      const car = await carRes.json();
      car.sort((a, b) => a.name.localeCompare(b.name));
      setCareers(car);
      setActiveCareerId((prev) => prev ?? car[0]?.id ?? null);

      const dict = {};
      await Promise.all(
        car.map(async (c) => {
          const r = await fetch(`${API}/api/courses?career_id=${c.id}`);
          const d = (await r.json()) || [];
          dict[c.id] = d.sort((a, b) => a.name.localeCompare(b.name));
        })
      );
      setCoursesByCareer(dict);
    } catch {
      setMsg({ type: "error", text: "No se pudo cargar la información." });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // -------------------- MEMOS --------------------
  const filteredCareers = useMemo(() => {
    const q = careerSearch.trim().toLowerCase();
    if (!q) return careers;
    return careers.filter((c) => c.name.toLowerCase().includes(q));
  }, [careers, careerSearch]);

  const visibleCourses = useMemo(() => {
    if (!activeCareerId) return [];
    const list = coursesByCareer[activeCareerId] || [];
    const q = courseSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((m) => m.name.toLowerCase().includes(q));
  }, [coursesByCareer, activeCareerId, courseSearch]);

  const activeCareer = careers.find((c) => c.id === activeCareerId) || null;

  // -------------------- ACTIONS --------------------
  const addCourse = async () => {
    const name = newCourse.trim();
    if (!activeCareerId) {
      setMsg({ type: "warn", text: "Primero elegí una carrera." });
      return;
    }
    if (name.length < 2) {
      setMsg({ type: "warn", text: "El nombre es muy corto." });
      return;
    }
    const dup = (coursesByCareer[activeCareerId] || []).some(
      (m) => m.name.toLowerCase() === name.toLowerCase()
    );
    if (dup) {
      setMsg({ type: "warn", text: "Esa materia ya existe en la carrera." });
      return;
    }

    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch(`${API}/api/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career_id: activeCareerId, name }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || "Error creando materia");
      }
      const created = await res.json();
      setCoursesByCareer((prev) => ({
        ...prev,
        [activeCareerId]: [...(prev[activeCareerId] || []), created].sort((a, b) =>
          a.name.localeCompare(b.name)
        ),
      }));
      setNewCourse("");
      setMsg({ type: "ok", text: "Materia agregada." });
    } catch (e) {
      setMsg({ type: "error", text: e.message ?? "Error creando materia." });
    } finally {
      setBusy(false);
    }
  };

  const removeCourse = async (courseId) => {
    if (!confirm("¿Eliminar esta materia?")) return;
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      const res = await fetch(`${API}/api/courses/${courseId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error eliminando materia");
      setCoursesByCareer((prev) => ({
        ...prev,
        [activeCareerId]: (prev[activeCareerId] || []).filter((m) => m.id !== courseId),
      }));
      setMsg({ type: "ok", text: "Materia eliminada." });
    } catch (e) {
      setMsg({ type: "error", text: e.message ?? "Error eliminando materia." });
    } finally {
      setBusy(false);
    }
  };

  const exportCSV = (scope = "career") => {
    const rows = [];
    if (scope === "career" && activeCareer) {
      (coursesByCareer[activeCareerId] || []).forEach((m) =>
        rows.push({ career: activeCareer.name, course: m.name })
      );
    } else {
      careers.forEach((c) => {
        (coursesByCareer[c.id] || []).forEach((m) =>
          rows.push({ career: c.name, course: m.name })
        );
      });
    }
    const header = "Carrera,Materia\n";
    const body = rows
      .map(
        (r) =>
          `"${r.career.replace(/"/g, '""')}","${r.course.replace(/"/g, '""')}"`
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `materias_${scope}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // -------------------- VIEW --------------------
  return (
    <Protected>
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <h1 className="text-2xl font-semibold">Materias</h1>
        <div className="ml-auto flex gap-2">
          <button className="btn" onClick={() => exportCSV("career")} disabled={!activeCareer}>
            Exportar carrera
          </button>
          <button className="btn" onClick={() => exportCSV("all")}>Exportar todo</button>
        </div>
      </div>

      {/* Mensajes */}
      {msg.text && (
        <div
          className={`rounded-xl2 px-4 py-2 mb-4 border shadow-soft ${
            msg.type === "ok"
              ? "bg-green-50 border-green-200 text-green-700"
              : msg.type === "warn"
              ? "bg-yellow-50 border-yellow-200 text-yellow-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Sidebar carreras */}
        <aside className="md:col-span-4 lg:col-span-3">
          <div className="card">
            <div className="font-semibold mb-2">Carreras</div>
            <input
              className="input w-full mb-3"
              placeholder="Buscar carrera..."
              value={careerSearch}
              onChange={(e) => setCareerSearch(e.target.value)}
            />
            <ul className="space-y-2 max-h-[60vh] overflow-auto pr-1">
              {filteredCareers.map((c) => {
                const count = (coursesByCareer[c.id] || []).length;
                const active = c.id === activeCareerId;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => {
                        setActiveCareerId(c.id);
                        setCourseSearch("");
                        setMsg({ type: "", text: "" });
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl2 border shadow-soft transition ${
                        active ? "bg-iamde-primary/10 border-iamde-primary" : "bg-white"
                      } hover:bg-iamde-primary/5`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`font-medium ${active ? "text-iamde-primary" : ""}`}>
                          {c.name}
                        </span>
                        <span className="text-xs rounded-full px-2 py-0.5 bg-gray-100 border">
                          {count}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
              {filteredCareers.length === 0 && (
                <li className="text-gray-500">No hay carreras.</li>
              )}
            </ul>
          </div>
        </aside>

        {/* Panel principal */}
        <section className="md:col-span-8 lg:col-span-9">
          <div className="card">
            {/* Barra de acciones */}
            <div className="flex flex-col md:flex-row gap-3 md:items-center mb-4">
              <div className="flex-1">
                <div className="text-sm text-gray-500">Carrera seleccionada</div>
                <div className="text-lg font-semibold">
                  {activeCareer ? activeCareer.name : "—"}
                </div>
              </div>

              {/* 👇 nuevo layout para input + botón con misma altura */}
              <div className="grid md:w-[60%] grid-cols-[1fr_auto] gap-2">
                <input
                  className="input h-10"
                  placeholder="Nueva materia"
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                />
                <button
                  className="btn-primary h-10 whitespace-nowrap"
                  onClick={addCourse}
                  disabled={busy || !activeCareer}
                >
                  Agregar
                </button>
              </div>
            </div>

            {/* Búsqueda y conteo */}
            <div className="flex items-center gap-3 mb-3">
              <input
                className="input flex-1"
                placeholder="Buscar materia…"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
              />
              <div className="text-sm text-gray-500">
                {visibleCourses.length} resultado(s)
              </div>
            </div>

            {/* Chips de materias */}
            <div className="min-h-[120px]">
              {activeCareer ? (
                visibleCourses.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {visibleCourses.map((m) => (
                      <li
                        key={m.id}
                        className="group inline-flex items-center gap-2 bg-white border rounded-full px-3 py-1.5 shadow-soft"
                      >
                        <span className="leading-none">{m.name}</span>
                        <button
                          onClick={() => removeCourse(m.id)}
                          className="text-red-600 text-sm opacity-70 group-hover:opacity-100 hover:underline"
                          disabled={busy}
                        >
                          Eliminar
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-gray-500">No hay materias para mostrar.</div>
                )
              ) : (
                <div className="text-gray-500">Elegí una carrera del listado.</div>
              )}
            </div>
          </div>
        </section>
      </div>
    </Protected>
  );
}
