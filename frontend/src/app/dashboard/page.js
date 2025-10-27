// frontend/src/app/dashboard/page.js
"use client";
import Protected from "../../components/Protected";
import { getUser } from "../../lib/auth";

export default function DashboardPage() {
  const user = getUser();
  return (
    <Protected>
      <div className="card">
        <h2 className="text-xl font-semibold mb-2">Panel IAMDE</h2>
        <p>Bienvenido {user?.full_name || "usuario"}.</p>
      </div>
    </Protected>
  );
}
