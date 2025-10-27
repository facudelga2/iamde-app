"use client";

import { useEffect, useMemo, useState } from "react";
import Protected from "../../components/Protected";

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001";

const initial = { first_name:"", last_name:"", dni:"", email:"", phone:"" };

function validate(f) {
  const v = {
    firstOk: f.first_name.trim().length > 0,
    lastOk:  f.last_name.trim().length > 0,
    dniOk:   /^[A-Za-z0-9]{6,20}$/.test(f.dni.trim()),
    emailOk: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()),
    phoneOk: /^\+[1-9]\d{7,14}$/.test(f.phone.trim()),
  };
  v.canSave = v.firstOk && v.lastOk && v.dniOk && v.emailOk && v.phoneOk;
  return v;
}

export default function TeachersPage() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  const [editing, setEditing] = useState(null);
  const [eForm, setEForm] = useState(initial);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch(`${API}/api/teachers`, { cache: "no-store" });
      setRows(await res.json());
    })();
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let data = !needle ? rows : rows.filter(t =>
      t.first_name.toLowerCase().includes(needle) ||
      t.last_name.toLowerCase().includes(needle)  ||
      t.email.toLowerCase().includes(needle)      ||
      (t.dni ?? "").toLowerCase().includes(needle)||
      (t.phone ?? "").includes(needle)
    );
    if (sort === "name") {
      data = [...data].sort((a,b) =>
        `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`, "es")
      );
    } else {
      data = [...data].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return data;
  }, [rows, q, sort]);

  const onChange = (e) => {
    setServerError("");
    const { name, value } = e.target;
    setForm(s => ({ ...s, [name]: value }));
  };
  const v = validate(form);

  const submit = async (e) => {
    e.preventDefault();
    if (!v.canSave || saving) return;
    setSaving(true); setServerError("");
    try {
      const res = await fetch(`${API}/api/teachers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        let data = null; try { data = await res.json(); } catch {}
        if (res.status === 409 && data?.fields?.length) {
          setServerError(`Ya existe un docente con ${data.fields.join(" y ")}`);
        } else {
          setServerError(data?.error || "No se pudo crear el docente");
        }
        return;
      }
      const created = await res.json();
      setRows(r => [created, ...r]);
      setForm(initial);
    } catch (err) {
      setServerError("Error de red");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("¿Eliminar docente?")) return;
    try {
      await fetch(`${API}/api/teachers/${id}`, { method:"DELETE" });
      setRows(r => r.filter(x => x.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (t) => {
    setEditing(t);
    setEForm({
      first_name: t.first_name, last_name: t.last_name, dni: t.dni,
      email: t.email, phone: t.phone
    });
    setEditError("");
  };
  const closeEdit = () => { setEditing(null); setEForm(initial); setEditError(""); setEditSaving(false); };
  const ev = validate(eForm);

  const saveEdit = async () => {
    if (!editing || !ev.canSave || editSaving) return;
    setEditSaving(true); setEditError("");
    try {
      const res = await fetch(`${API}/api/teachers/${editing.id}`, {
        method:"PUT",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(eForm),
      });
      if (!res.ok) {
        let data = null; try { data = await res.json(); } catch {}
        if (res.status === 409 && data?.fields?.length) {
          setEditError(`Ya existe un docente con ${data.fields.join(" y ")}`);
        } else {
          setEditError(data?.error || "No se pudo editar");
        }
        setEditSaving(false);
        return;
      }
      const updated = await res.json();
      setRows(r => r.map(x => x.id===updated.id ? updated : x));
      closeEdit();
    } catch (e) {
      setEditError("Error de red"); setEditSaving(false);
    }
  };

  const exportCSV = () => {
    const cols = ["id","first_name","last_name","dni","email","phone","created_at"];
    const lines = [cols.join(",")];
    filtered.forEach(t => {
      const row = cols.map(c => `"${String(t[c] ?? "").replace(/"/g,'""')}"`);
      lines.push(row.join(","));
    });
    const blob = new Blob([lines.join("\n")], { type:"text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "docentes.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Protected>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Docentes</h1>
          <div className="flex flex-wrap items-center gap-2">
            <input className="input" placeholder="Buscar…"
              value={q} onChange={(e)=>setQ(e.target.value)} />
            <select className="input" value={sort} onChange={(e)=>setSort(e.target.value)}>
              <option value="recent">Recientes</option>
              <option value="name">Nombre (A-Z)</option>
            </select>
            <button className="btn" onClick={exportCSV}>Exportar CSV</button>
          </div>
        </div>

        {/* Alta */}
        <form onSubmit={submit} className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><input name="first_name" className="input" placeholder="Nombre" value={form.first_name} onChange={(e)=>{setServerError(""); setForm(f=>({...f, first_name:e.target.value}))}} /></div>
            <div><input name="last_name"  className="input" placeholder="Apellido" value={form.last_name}  onChange={(e)=>{setServerError(""); setForm(f=>({...f, last_name:e.target.value}))}} /></div>
            <div><input name="dni"        className="input" placeholder="DNI / Pasaporte" value={form.dni} onChange={(e)=>{setServerError(""); setForm(f=>({...f, dni:e.target.value}))}} />{!validate(form).dniOk && form.dni && <p className="text-red-600 text-sm mt-1">6–20 dígitos o alfanumérico</p>}</div>
            <div><input name="email"      className="input" placeholder="Email" value={form.email} onChange={(e)=>{setServerError(""); setForm(f=>({...f, email:e.target.value}))}} />{!validate(form).emailOk && form.email && <p className="text-red-600 text-sm mt-1">Email inválido</p>}</div>
            <div><input name="phone"      className="input" placeholder="Teléfono (ej. +549351...)" value={form.phone} onChange={(e)=>{setServerError(""); setForm(f=>({...f, phone:e.target.value}))}} />{!validate(form).phoneOk && form.phone && <p className="text-red-600 text-sm mt-1">Teléfono: + y 8–15 dígitos</p>}</div>
          </div>

          {serverError && <div className="mt-4 p-3 rounded-xl bg-red-100 text-red-800">{serverError}</div>}

          <div className="mt-4">
            <button className="btn btn-primary" disabled={!validate(form).canSave || saving}>
              {saving ? "Guardando..." : "Agregar"}
            </button>
          </div>
        </form>

        {/* Listado */}
        <div className="card">
          <h2 className="font-semibold mb-4">Listado</h2>
          {filtered.length === 0 ? (
            <p className="text-gray-600">No hay docentes.</p>
          ) : (
            <ul className="divide-y">
              {filtered.map(t => (
                <li key={t.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{t.first_name} {t.last_name} — {t.email}</div>
                    <div className="text-sm text-gray-600">DNI {t.dni} | Tel: {t.phone}</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn" onClick={()=>openEdit(t)}>Editar</button>
                    <button className="btn" onClick={()=>remove(t.id)}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal de edición */}
      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-soft p-6 w-full max-w-2xl">
            <h3 className="text-lg font-semibold mb-4">Editar docente</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div><input className="input" value={eForm.first_name} onChange={(e)=>setEForm(f=>({...f, first_name:e.target.value}))} placeholder="Nombre" /></div>
              <div><input className="input" value={eForm.last_name}  onChange={(e)=>setEForm(f=>({...f, last_name:e.target.value}))}  placeholder="Apellido" /></div>
              <div><input className="input" value={eForm.dni}        onChange={(e)=>setEForm(f=>({...f, dni:e.target.value}))}        placeholder="DNI / Pasaporte" />{!validate(eForm).dniOk && eForm.dni && <p className="text-red-600 text-sm mt-1">6–20 dígitos o alfanumérico</p>}</div>
              <div><input className="input" value={eForm.email}      onChange={(e)=>setEForm(f=>({...f, email:e.target.value}))}      placeholder="Email" />{!validate(eForm).emailOk && eForm.email && <p className="text-red-600 text-sm mt-1">Email inválido</p>}</div>
              <div><input className="input" value={eForm.phone}      onChange={(e)=>setEForm(f=>({...f, phone:e.target.value}))}      placeholder="Teléfono (ej. +549351...)" />{!validate(eForm).phoneOk && eForm.phone && <p className="text-red-600 text-sm mt-1">Teléfono: + y 8–15 dígitos</p>}</div>
            </div>

            {editError && <div className="mt-4 p-3 rounded-xl bg-red-100 text-red-800">{editError}</div>}

            <div className="mt-4 flex justify-end gap-2">
              <button className="btn" onClick={closeEdit}>Cancelar</button>
              <button className="btn btn-primary" disabled={!validate(eForm).canSave || editSaving} onClick={saveEdit}>
                {editSaving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Protected>
  );
}
