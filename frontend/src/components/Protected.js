// frontend/src/components/Protected.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../lib/auth";

// Componente de protección de rutas.
// Uso: <Protected><TuPaginaPrivada /></Protected>
// Si no hay sesión -> te lleva a /login
export default function Protected({ children }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    // chequeamos si hay user guardado
    const u = getUser();
    if (!u) {
      // no logueado => redirigir al login
      router.push("/login");
    } else {
      setOk(true);
    }
  }, [router]);

  if (!ok) {
    // mientras chequea / redirige, no mostramos nada privado
    return null;
  }

  return <>{children}</>;
}
