"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export default function TeachingAssignmentsPage() {
  const params = useSearchParams();

  const [careers, setCareers]   = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses]   = useState([]);
  const [assigns, setAssigns]   = useState([]);

  const [careerId, setCareerId]   = useState("");
  const [courseId, setCourseId]   = useState("");
  const [teacherId, setTeacherId] = useState("");

  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // 1) carga carreras/docentes
  useEffect(() => {
    (async () => {
      const [cRes, tRes] = await Promise.all([
        fetch(`${API}/api/careers`,  { cache:"no-store" }),
        fetch(`${API}/api/teachers`, { cache:"no-store" }),
      ]);
      const [cl, tl] = await Promise.all([cRes.json(), tRes.json()]);
      setCareers(cl);
      setTeachers(tl);

      // preselect career from URL
      const cid = params.get("career_id");
      if (cid && cl.find(c => String(c.id) === String(cid))) {
        setCareerId(String(cid));
      } else if (cl.length) {
        setCareerId(String(cl[0].id));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2) carga materias según carrera (y preselecciona course_id si viene en URL)
  useEffect(() => {
    (async () => {
      if (!careerId) { setCourses([]); setCourseId(""); return; }
      const r = await fetch(`${API}/api/courses?career_id=${careerId}`, { cache:"no-store" });
      const data = await r.json();
      setCourses(data);

      const pid = params.get("course_id");
      if (pid && data.find(c => String(c.id) === String(pid))) {
        setCourseId(String(pid));
      } else {
        setCourseId(data[0]?.id ? String(data[0].id) : "");
      }
    })();
  }, [careerId, params]);

  // 3) carga asignaciones según carrera/materia
  const loadAssigns = async () => {
    const qs = new URLSearchParams();
    if (careerId) qs.set("career_id", careerId);
    if (courseId) qs.set("course_id", courseId);
    if (q.trim()) qs.set("q", q.trim());
    const url = `${API}/api/teaching-assignments${qs.toString() ? `?${qs}` : ""}`;
    const r = await fetch(url, { cache:"no-store" });
    setAssigns(await r.json());
  };
  useEffect(() => { loadAssigns(); /* eslint-disable-next-line */ }, [careerId, courseId]);

  const canSave = careerId && courseId && teacherId && !saving;

  const submit = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true); setError("");
    try {
      const res = await fetch(`${API}/api/teaching-assignments`, {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({ course_id: Number(courseId), teacher_id: Number(teacherId) }),
      });
      if (!res.ok) {
        let data = null; try { data = await res.json(); } catch {}
        setError(data?.error || "No se pudo crear la asignación");
        return;
      }
      const created = await res.json();
      setAssigns(a => [created, ...a]);
      setTeacherId("");
    } catch (e) {
      setError("Error de red");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("¿Eliminar esta asignación?")) return;
    await fetch(`${API}/api/teaching-assignments/${id}`, { method:"DELETE" });
    setAssigns(a => a.filter(x => x.id !== id));
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return assigns;
    return assigns.filter(a =>
      a.teacher_name.toLowerCase().includes(needle) ||
      a.course_name.toLowerCase().includes(needle)  ||
      a.career_name.toLowerCase().includes(needle)  ||
      (a.teacher_email || "").toLowerCase().includes(needle)
    );
  }, [assigns, q]);

  return (
    <Protected>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Asignación de docentes a materias</h1>
          <div className="flex gap-2">
            <input className="input" placeholder="Buscar (docente, materia, carrera, email)"
              value={q} onChange={(e)=>setQ(e.target.value)} />
            <button className="btn" onClick={loadAssigns}>Buscar</button>
          </div>
        </div>

        <form onSubmit={submit} className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600">Carrera</label>
              <select className="input" value={careerId} onChange={(e)=>setCareerId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {careers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Materia</label>
              <select className="input" value={courseId} onChange={(e)=>setCourseId(e.target.value)} disabled={!careerId}>
                {!careerId && <option value="">Elegí la carrera primero</option>}
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Docente</label>
              <select className="input" value={teacherId} onChange={(e)=>setTeacherId(e.target.value)}>
                <option value="">Seleccionar…</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.first_name} {t.last_name} — {t.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <div className="mt-4 p-3 rounded-xl bg-red-100 text-red-800">{error}</div>}

          <div className="mt-4">
            <button className="btn btn-primary" disabled={!canSave}>
              {saving ? "Guardando..." : "Asignar docente"}
            </button>
          </div>
        </form>

        <div className="card">
          <h2 className="font-semibold mb-4">Asignaciones</h2>
          {filtered.length === 0 ? (
            <p className="text-gray-600">No hay asignaciones para mostrar.</p>
          ) : (
            <ul className="divide-y">
              {filtered.map(a => (
                <li key={a.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {a.teacher_name} <span className="text-gray-500">({a.teacher_email})</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {a.career_name} — <strong>{a.course_name}</strong>
                    </div>
                  </div>
                  <button className="btn" onClick={()=>remove(a.id)}>Eliminar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Protected>
  );
}
