// frontend/src/components/NavBar.js
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAuth, getUser } from "../lib/auth";

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState(null);

  // cargar usuario guardado en localStorage
  useEffect(() => {
    setCurrentUser(getUser());
  }, []);

  function handleLogout() {
    clearAuth();
    setCurrentUser(null);
    router.push("/login");
  }

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/students", label: "Alumnos" },
    { href: "/careers", label: "Carreras" },
    { href: "/courses", label: "Materias" },
    { href: "/enrollments", label: "Inscripciones" },
    { href: "/teachers", label: "Docentes" },
    { href: "/teaching-assignments", label: "Asignaciones" },
    { href: "/exams", label: "Exámenes" },
    { href: "/grades", label: "Notas" },
  ];

  return (
    <header className="w-full bg-white/80 backdrop-blur sticky top-0 z-50 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link className="flex items-center gap-2" href="/">
          <span className="inline-flex h-8 w-8 rounded-full bg-rose-600 text-white items-center justify-center font-bold">
            I
          </span>
          <span className="font-semibold tracking-wide">IAMDE</span>
        </Link>

        <nav className="text-sm flex flex-wrap items-center gap-3">
          {links.map((l) => (
            <Link
              key={l.href}
              className={
                "hover:text-iamde-primary " +
                (pathname === l.href ? "font-semibold text-iamde-primary" : "")
              }
              href={l.href}
            >
              {l.label}
            </Link>
          ))}

          {currentUser ? (
            <button
              onClick={handleLogout}
              className="border rounded px-2 py-1 text-xs hover:bg-gray-50"
            >
              Salir
            </button>
          ) : (
            <Link
              className={
                "border rounded px-2 py-1 text-xs hover:bg-gray-50 " +
                (pathname === "/login"
                  ? "font-semibold text-iamde-primary"
                  : "")
              }
              href="/login"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
