"use client";

import { useEffect, useState, useMemo } from "react";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

export default function EnrollmentsPage() {
  const [students, setStudents] = useState([]);
  const [careers, setCareers]   = useState([]);
  const [courses, setCourses]   = useState([]);

  const [studentId, setStudentId] = useState("");
  const [careerId,  setCareerId ] = useState("");
  const [courseId,  setCourseId ] = useState("");

  const [rows, setRows] = useState([]);
  const [err, setErr]   = useState("");
  const [loading, setLoading] = useState(true);

  // Helpers fetch
  const fetchJSON = async (url, opt={}) => {
    const res = await fetch(url, { cache: "no-store", ...opt });
    if (!res.ok) {
      const t = await res.text().catch(()=> "");
      throw new Error(t || `HTTP ${res.status}`);
    }
    return res.json();
  };

  const loadBasics = async () => {
    setErr("");
    try {
      const [st, cr] = await Promise.all([
        fetchJSON(`${API}/api/students`),
        fetchJSON(`${API}/api/careers`),
      ]);
      setStudents(st || []);
      setCareers(cr  || []);
    } catch (e) {
      console.error(e);
      setErr("No se pudo cargar alumnos/carreras");
    }
  };

  const loadCourses = async (cid) => {
    setErr("");
    setCourses([]);
    setCourseId("");
    if (!cid) return;
    try {
      const cs = await fetchJSON(`${API}/api/courses?career_id=${cid}`);
      setCourses(cs || []);
    } catch (e) {
      console.error(e);
      setErr("No se pudo cargar materias");
    }
  };

  const loadEnrollments = async (filters={}) => {
    setErr("");
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filters.student_id) qs.set("student_id", filters.student_id);
      if (filters.career_id)  qs.set("career_id",  filters.career_id);
      if (filters.course_id)  qs.set("course_id",  filters.course_id);
      const url = `${API}/api/enrollments${qs.toString() ? `?${qs}` : ""}`;
      const data = await fetchJSON(url);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setErr("No se pudo cargar inscripciones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await loadBasics();
      await loadEnrollments({});
    })();
  }, []);

  // Cuando cambia la carrera, cargo materias
  useEffect(() => { loadCourses(careerId); }, [careerId]);

  const add = async () => {
    setErr("");
    if (!studentId || !courseId) {
      setErr("Elegí alumno y materia");
      return;
    }
    try {
      const res = await fetch(`${API}/api/enrollments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: Number(studentId), course_id: Number(courseId) })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data?.error || "Error creando inscripción");
        return;
      }
      // recargo listado (filtrado por alumno si hay)
      await loadEnrollments({ student_id: studentId });
    } catch (e) {
      console.error(e);
      setErr("Error creando inscripción");
    }
  };

  const del = async (id) => {
    setErr("");
    try {
      const res = await fetch(`${API}/api/enrollments/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data?.error || "Error eliminando inscripción");
        return;
      }
      // recargo manteniendo últimos filtros
      await loadEnrollments({ student_id: studentId, career_id: careerId, course_id: courseId });
    } catch (e) {
      console.error(e);
      setErr("Error eliminando inscripción");
    }
  };

  return (
    <Protected>
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">Inscripciones</h1>

        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm mb-1">Alumno</label>
              <select className="input"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}>
                <option value="">– Elegir –</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.last_name}, {s.first_name} (#{s.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Carrera</label>
              <select className="input"
                value={careerId}
                onChange={(e) => setCareerId(e.target.value)}>
                <option value="">– Elegir –</option>
                {careers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">Materia</label>
              <select className="input"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                disabled={!careerId}>
                <option value="">{careerId ? "– Elegir –" : "Elegí una carrera primero"}</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <button className="btn btn-primary" onClick={add}>Inscribir</button>
          </div>

          {err && <div className="mt-4 p-3 bg-red-100 rounded">{err}</div>}
        </div>

        <div className="card">
          <h2 className="text-lg font-medium mb-3">Listado</h2>

          {/* Filtros rápidos */}
          <div className="flex flex-wrap gap-2 mb-3">
            <button className="btn" onClick={() => loadEnrollments({})}>Todos</button>
            <button className="btn" onClick={() => studentId ? loadEnrollments({ student_id: studentId }) : null} disabled={!studentId}>Del alumno</button>
            <button className="btn" onClick={() => careerId ? loadEnrollments({ career_id: careerId }) : null}   disabled={!careerId}>De la carrera</button>
            <button className="btn" onClick={() => courseId ? loadEnrollments({ course_id: courseId }) : null}   disabled={!courseId}>De la materia</button>
          </div>

          {loading ? (
            <p>Cargando...</p>
          ) : rows.length === 0 ? (
            <p>No hay inscripciones.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map(r => (
                <li key={r.id} className="flex items-center justify-between border rounded-xl2 px-3 py-2">
                  <div className="text-sm">
                    <div>
                      <span className="font-medium">{r.last_name}, {r.first_name}</span>{" "}
                      → <span className="font-medium">{r.course_name}</span>{" "}
                      <span className="text-gray-600">({r.career_name})</span>
                    </div>
                    <div className="text-gray-500">#{r.id} • {new Date(r.created_at).toLocaleString()}</div>
                  </div>
                  <button className="btn" onClick={() => del(r.id)}>Quitar</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Protected>
  );
}
