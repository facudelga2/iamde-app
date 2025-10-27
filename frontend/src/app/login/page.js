// frontend/src/app/login/page.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import { setAuth } from "../../lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg(null);

    try {
      // POST /login al backend
      const data = await apiFetch("/login", {
        method: "POST",
        body: { email, password: pass },
      });

      // espero que el backend devuelva { token, user: { ... } }
      if (!data?.token) {
        throw new Error("Login sin token");
      }

      setAuth({ token: data.token, user: data.user || null });

      setMsg({ type: "ok", text: "Login correcto." });
      router.push("/dashboard");
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.message || "Error de login",
      });
    }
  }

  return (
    <main className="max-w-md mx-auto px-4 py-10">
      <h1 className="text-xl font-semibold mb-4">Ingreso</h1>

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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Contraseña</label>
          <input
            type="password"
            className="border rounded px-3 py-2 w-full"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="********"
          />
        </div>

        <button
          type="submit"
          className="border rounded px-3 py-2 w-full hover:bg-gray-50"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
