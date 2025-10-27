// frontend/src/app/students/page.js
"use client";

import { useEffect, useMemo, useState } from "react";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

const initial = {
  first_name: "",
  last_name: "",
  dni: "",
  email: "",
  phone: "",
  birthdate: "",
};

function validate(form) {
  const v = {
    firstOk: form.first_name.trim().length > 0,
    lastOk: form.last_name.trim().length > 0,
    dniOk: /^[A-Za-z0-9]{6,20}$/.test(form.dni.trim()),
    emailOk: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()),
    phoneOk: /^\+[1-9]\d{7,14}$/.test(form.phone.trim()),
    birthOk: (() => {
      const d = form.birthdate;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
      const b = new Date(d);
      const t = new Date();
      let age = t.getFullYear() - b.getFullYear();
      const m = t.getMonth() - b.getMonth();
      if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
      return age >= 10 && age <= 120;
    })(),
  };
  v.canSave = v.firstOk && v.lastOk && v.dniOk && v.emailOk && v.phoneOk && v.birthOk;
  return v;
}

export default function StudentsPage() {
  // listado
  const [rows, setRows] = useState([]);

  // alta
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  // búsqueda/orden/paginación
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent"); // recent | name
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // edición (modal)
  const [editing, setEditing] = useState(null); // objeto alumno o null
  const [editForm, setEditForm] = useState(initial);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  // cargar
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/api/students`, { cache: "no-store" });
        setRows(await res.json());
      } catch (e) {
        console.error("Error cargando alumnos:", e);
      }
    })();
  }, []);

  // filtros + orden
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let data = !needle
      ? rows
      : rows.filter((s) => {
          return (
            s.first_name.toLowerCase().includes(needle) ||
            s.last_name.toLowerCase().includes(needle) ||
            s.email.toLowerCase().includes(needle) ||
            (s.dni ?? "").toLowerCase().includes(needle) ||
            (s.phone ?? "").includes(needle)
          );
        });

    if (sort === "name") {
      data = [...data].sort((a, b) =>
        `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`, "es")
      );
    } else {
      // recent
      data = [...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return data;
  }, [rows, q, sort]);

  // paginado
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  // alta
  const v = validate(form);
  const onChange = (e) => {
    setServerError("");
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!v.canSave || saving) return;
    setSaving(true);
    setServerError("");

    try {
      const res = await fetch(`${API}/api/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        let data = null;
        try { data = await res.json(); } catch {}
        if (res.status === 409 && data?.fields?.length) {
          setServerError(`Ya existe un alumno con ${data.fields.join(" y ")}`);
        } else {
          setServerError(data?.error || "No se pudo crear el alumno");
        }
        return;
      }

      const created = await res.json();
      setRows((r) => [created, ...r]);
      setForm(initial);
    } catch (err) {
      console.error(err);
      setServerError("Error de red al crear el alumno");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await fetch(`${API}/api/students/${id}`, { method: "DELETE" });
      setRows((r) => r.filter((x) => x.id !== id));
    } catch (e) {
      console.error("Error eliminando:", e);
    }
  };

  // edición
  const openEdit = (s) => {
    setEditError("");
    setEditing(s);
    setEditForm({
      id: s.id,
      first_name: s.first_name,
      last_name: s.last_name,
      dni: s.dni,
      email: s.email,
      phone: s.phone,
      birthdate: (s.birthdate ?? "").slice(0, 10), // yyyy-mm-dd
    });
  };
  const closeEdit = () => {
    setEditing(null);
    setEditForm(initial);
    setEditError("");
    setEditSaving(false);
  };
  const editV = validate(editForm);

  const saveEdit = async () => {
    if (!editing || !editV.canSave || editSaving) return;
    setEditSaving(true);
    setEditError("");

    try {
      const res = await fetch(`${API}/api/students/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (!res.ok) {
        let data = null;
        try { data = await res.json(); } catch {}
        if (res.status === 409 && data?.fields?.length) {
          setEditError(`Ya existe un alumno con ${data.fields.join(" y ")}`);
        } else {
          setEditError(data?.error || "No se pudo editar el alumno");
        }
        setEditSaving(false);
        return;
      }

      const updated = await res.json();
      setRows((r) => r.map((x) => (x.id === updated.id ? updated : x)));
      closeEdit();
    } catch (e) {
      console.error(e);
      setEditError("Error de red al editar");
      setEditSaving(false);
    }
  };

  // CSV
  const exportCSV = () => {
    const cols = ["id","first_name","last_name","dni","email","phone","birthdate","created_at"];
    const lines = [cols.join(",")];
    filtered.forEach((s) => {
      const row = cols.map((c) =>
        `"${String(s[c] ?? "").replace(/"/g, '""')}"`
      );
      lines.push(row.join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "alumnos.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Protected>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Alumnos</h1>

          <div className="flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Buscar (nombre, email, DNI, teléfono)"
              className="input"
            />
            <select
              className="input"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              title="Ordenar"
            >
              <option value="recent">Recientes</option>
              <option value="name">Nombre (A-Z)</option>
            </select>
            <button className="btn" onClick={exportCSV}>Exportar CSV</button>
          </div>
        </div>

        {/* Alta */}
        <form onSubmit={onSubmit} className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <input name="first_name" value={form.first_name} onChange={onChange} placeholder="Nombre" className="input" />
            </div>
            <div>
              <input name="last_name" value={form.last_name} onChange={onChange} placeholder="Apellido" className="input" />
            </div>
            <div>
              <input name="dni" value={form.dni} onChange={onChange} placeholder="DNI / Pasaporte" className="input" />
              {!validate({ ...form }).dniOk && form.dni && (
                <p className="text-red-600 text-sm mt-1">6–20 dígitos o alfanumérico</p>
              )}
            </div>
            <div>
              <input name="email" value={form.email} onChange={onChange} placeholder="Email" className="input" />
              {!validate({ ...form }).emailOk && form.email && (
                <p className="text-red-600 text-sm mt-1">Debe contener @ y dominio válido</p>
              )}
            </div>
            <div>
              <input name="phone" value={form.phone} onChange={onChange} placeholder="Teléfono (ej. +549351...)" className="input" />
              {!validate({ ...form }).phoneOk && form.phone && (
                <p className="text-red-600 text-sm mt-1">Teléfono internacional 8–15 dígitos</p>
              )}
            </div>
            <div>
              <input type="date" name="birthdate" value={form.birthdate} onChange={onChange} className="input" />
              {!validate({ ...form }).birthOk && form.birthdate && (
                <p className="text-red-600 text-sm mt-1">Edad válida 10–120 años</p>
              )}
            </div>
          </div>

          {serverError && (
            <div className="mt-4 p-3 rounded-xl bg-red-100 text-red-800">{serverError}</div>
          )}

          <div className="mt-4">
            <button disabled={!v.canSave || saving} className="btn btn-primary">
              {saving ? "Guardando..." : "Agregar"}
            </button>
          </div>
        </form>

        {/* Listado + acciones */}
        <div className="card">
          <h2 className="font-semibold mb-4">Listado</h2>

          {pageRows.length === 0 ? (
            <p className="text-gray-600">No hay alumnos para mostrar.</p>
          ) : (
            <ul className="divide-y">
              {pageRows.map((s) => (
                <li key={s.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {s.first_name} {s.last_name} — {s.email}
                    </div>
                    <div className="text-sm text-gray-600">
                      DNI {s.dni} | Tel: {s.phone} | Nac: {new Date(s.birthdate).toISOString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn" onClick={() => openEdit(s)}>Editar</button>
                    <button className="btn" onClick={() => remove(s.id)}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* paginación */}
          <div className="mt-4 flex items-center justify-end gap-2">
            <button className="btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
            <span className="text-sm text-gray-600">
              Página {page} de {totalPages} — {filtered.length} resultados
            </span>
            <button className="btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>→</button>
          </div>
        </div>
      </div>

      {/* MODAL EDICIÓN */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-soft p-6 w-full max-w-2xl">
            <h3 className="text-lg font-semibold mb-4">Editar alumno</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <input className="input" name="first_name" value={editForm.first_name}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, first_name:e.target.value })); }} placeholder="Nombre" />
              </div>
              <div>
                <input className="input" name="last_name" value={editForm.last_name}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, last_name:e.target.value })); }} placeholder="Apellido" />
              </div>
              <div>
                <input className="input" name="dni" value={editForm.dni}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, dni:e.target.value })); }} placeholder="DNI / Pasaporte" />
                {!editV.dniOk && editForm.dni && <p className="text-red-600 text-sm mt-1">6–20 dígitos o alfanumérico</p>}
              </div>
              <div>
                <input className="input" name="email" value={editForm.email}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, email:e.target.value })); }} placeholder="Email" />
                {!editV.emailOk && editForm.email && <p className="text-red-600 text-sm mt-1">Debe contener @ y dominio válido</p>}
              </div>
              <div>
                <input className="input" name="phone" value={editForm.phone}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, phone:e.target.value })); }} placeholder="Teléfono (ej. +549351...)" />
                {!editV.phoneOk && editForm.phone && <p className="text-red-600 text-sm mt-1">Teléfono internacional 8–15 dígitos</p>}
              </div>
              <div>
                <input className="input" type="date" name="birthdate" value={editForm.birthdate}
                  onChange={(e)=>{ setEditError(""); setEditForm(f=>({ ...f, birthdate:e.target.value })); }} />
                {!editV.birthOk && editForm.birthdate && <p className="text-red-600 text-sm mt-1">Edad válida 10–120 años</p>}
              </div>
            </div>

            {editError && <div className="mt-4 p-3 rounded-xl bg-red-100 text-red-800">{editError}</div>}

            <div className="mt-4 flex justify-end gap-2">
              <button className="btn" onClick={closeEdit}>Cancelar</button>
              <button className="btn btn-primary" disabled={!editV.canSave || editSaving} onClick={saveEdit}>
                {editSaving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Protected>
  );
}
