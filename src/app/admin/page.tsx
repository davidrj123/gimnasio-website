"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Lock,
  RefreshCw,
  Download,
  ArrowLeft,
  ShieldCheck,
  Search,
  AlertCircle,
} from "lucide-react";
import type {
  AdminStats,
  EnrollmentRecord,
  EnrollmentStatus,
} from "@/lib/types";
import { BrandLogo } from "@/components/BrandLogo";

const STATUS_LABELS: Record<EnrollmentStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  active: "Activa",
  cancelled: "Cancelada",
};

const STATUS_COLORS: Record<EnrollmentStatus, string> = {
  pending: "border-[#E5A900]/50 bg-[#E5A900]/15 text-[#E5A900]",
  confirmed: "border-[#00B4D8]/50 bg-[#00B4D8]/15 text-[#00B4D8]",
  active: "border-[#25D366]/50 bg-[#25D366]/15 text-[#25D366]",
  cancelled: "border-red-500/40 bg-red-500/15 text-red-300",
};

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function fetchAdminData(
    authToken = token,
    filterStatus = statusFilter,
    searchQuery = search
  ) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set("status", filterStatus);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetch(`/api/admin/enrollments?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${authToken.trim()}`,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthenticated(false);
        setError(data.error || "Token inválido o acceso denegado.");
        return;
      }
      setEnrollments(data.enrollments);
      setStats(data.stats);
      setAuthenticated(true);
    } catch {
      setError("Error de conexión al consultar la API administrativa.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id: string, newStatus: EnrollmentStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/enrollments/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        await fetchAdminData();
      } else {
        setError(data.error || "No se pudo actualizar el estado.");
      }
    } finally {
      setUpdatingId(null);
    }
  }

  function exportCsv() {
    const headers = [
      "Codigo",
      "Nombre",
      "Email",
      "Telefono",
      "Plan",
      "Ciclo",
      "Objetivo",
      "Horario",
      "Estado",
      "Fecha",
    ];
    const rows = enrollments.map((e) => [
      e.registration_code,
      e.full_name,
      e.email,
      e.phone,
      e.plan_slug,
      e.billing_cycle,
      e.fitness_goal,
      e.preferred_schedule,
      e.status,
      e.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inscripciones-fitness-club-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen architectural-grid-bg text-white">
      <header className="border-b border-[#272730] bg-[#0B0B0D]/95">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden sm:inline-block border-l border-[#272730] pl-4 font-mono text-xs uppercase tracking-[0.18em] text-[#E5A900]">
              PANEL ADMINISTRATIVO
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 border border-[#272730] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#D4D4DC] hover:border-[#E5A900] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver al sitio</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
        {!authenticated ? (
          <div className="mx-auto max-w-md border border-[#272730] bg-[#121216] p-8">
            <div className="flex items-center gap-3 text-[#E5A900]">
              <Lock className="h-6 w-6" />
              <span className="font-mono text-xs uppercase tracking-[0.18em]">
                ACCESO RESTRINGIDO
              </span>
            </div>
            <h1 className="mt-3 font-display text-4xl font-extrabold uppercase text-white">
              GESTIÓN DE INSCRIPCIONES
            </h1>
            <p className="mt-2 text-sm text-[#B4B4C2]">
              Ingresa tu token administrativo (`ADMIN_API_SECRET`) para consultar y
              administrar miembros de forma segura.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchAdminData();
              }}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="admin-token"
                  className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                >
                  Admin API Secret *
                </label>
                <input
                  id="admin-token"
                  type="password"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="••••••••••••••••••••••••"
                  className="underline-input mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center bg-[#E5A900] font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] hover:bg-[#F5BC1A] disabled:opacity-60 cursor-pointer"
              >
                {loading ? "VERIFICANDO..." : "INICIAR SESIÓN ADMIN"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top Status & KPIs */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#E5A900]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    MOTOR ACTIVO: {stats?.storage_engine.toUpperCase()} · RLS ACTIVO
                  </span>
                </div>
                <h1 className="mt-1 font-display text-4xl font-extrabold uppercase text-white">
                  INSCRIPCIONES REGISTRADAS
                </h1>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => fetchAdminData()}
                  className="inline-flex h-11 items-center gap-2 border border-[#272730] bg-[#121216] px-4 font-mono text-xs uppercase tracking-[0.14em] text-white hover:border-[#E5A900] cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                  <span>Actualizar</span>
                </button>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex h-11 items-center gap-2 bg-[#E5A900] px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0B0B0D] hover:bg-[#F5BC1A] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exportar CSV</span>
                </button>
              </div>
            </div>

            {/* KPI Strip */}
            {stats && (
              <div className="grid grid-cols-2 gap-[1px] bg-[#272730] border border-[#272730] lg:grid-cols-5">
                {[
                  { label: "TOTAL INSCRIPCIONES", value: stats.total_enrollments },
                  { label: "PENDIENTES", value: stats.pending_enrollments },
                  { label: "CONFIRMADAS", value: stats.confirmed_enrollments },
                  { label: "ACTIVAS", value: stats.active_enrollments },
                  { label: "PASES DE PRUEBA", value: stats.total_trials },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-[#121216] p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-display text-4xl font-extrabold text-[#E5A900]">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Filters */}
            <div className="flex flex-col gap-4 border border-[#272730] bg-[#121216] p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A96]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") fetchAdminData(token, statusFilter, search);
                  }}
                  placeholder="Buscar por nombre, correo o código FC-..."
                  className="w-full border border-[#272730] bg-[#0B0B0D] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#6B6B7A] focus:border-[#E5A900] focus:outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  const next = e.target.value;
                  setStatusFilter(next);
                  fetchAdminData(token, next, search);
                }}
                className="border border-[#272730] bg-[#0B0B0D] px-4 py-2.5 font-mono text-xs uppercase text-white focus:border-[#E5A900] focus:outline-none cursor-pointer"
              >
                <option value="">Todos los estados</option>
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmada</option>
                <option value="active">Activa</option>
                <option value="cancelled">Cancelada</option>
              </select>

              <button
                type="button"
                onClick={() => fetchAdminData(token, statusFilter, search)}
                className="h-10 bg-[#1C1C23] border border-[#3A3A47] px-5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:border-[#E5A900] cursor-pointer"
              >
                Filtrar
              </button>
            </div>

            {/* Enrollments Table */}
            <div className="overflow-x-auto border border-[#272730] bg-[#121216]">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#272730] bg-[#18181F] font-mono text-[11px] uppercase tracking-[0.14em] text-[#9898A6]">
                    <th className="p-4">Código</th>
                    <th className="p-4">Miembro</th>
                    <th className="p-4">Contacto</th>
                    <th className="p-4">Plan / Ciclo</th>
                    <th className="p-4">Objetivo</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272730]">
                  {enrollments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-10 text-center font-mono text-xs uppercase tracking-[0.16em] text-[#8A8A96]"
                      >
                        No hay inscripciones que coincidan con el filtro.
                      </td>
                    </tr>
                  ) : (
                    enrollments.map((item) => (
                      <tr key={item.id} className="hover:bg-[#17171E]">
                        <td className="p-4 font-mono text-xs font-semibold text-[#E5A900]">
                          {item.registration_code}
                        </td>
                        <td className="p-4">
                          <p className="font-semibold text-white">{item.full_name}</p>
                          <p className="text-xs text-[#8A8A96]">
                            {new Date(item.created_at).toLocaleDateString("es-MX")}
                          </p>
                        </td>
                        <td className="p-4">
                          <p className="text-white">{item.email}</p>
                          <p className="font-mono text-xs text-[#9898A6]">{item.phone}</p>
                        </td>
                        <td className="p-4">
                          <p className="font-mono text-xs uppercase text-white">
                            {item.plan_slug}
                          </p>
                          <p className="text-xs text-[#9898A6]">{item.billing_cycle}</p>
                        </td>
                        <td className="p-4 font-mono text-xs uppercase text-[#D4D4DC]">
                          {item.fitness_goal}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-block border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                              STATUS_COLORS[item.status]
                            }`}
                          >
                            {STATUS_LABELS[item.status]}
                          </span>
                        </td>
                        <td className="p-4">
                          <select
                            aria-label={`Cambiar estado de ${item.full_name}`}
                            disabled={updatingId === item.id}
                            value={item.status}
                            onChange={(e) =>
                              handleStatusChange(
                                item.id,
                                e.target.value as EnrollmentStatus
                              )
                            }
                            className="border border-[#3A3A47] bg-[#0B0B0D] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#E5A900] cursor-pointer"
                          >
                            <option value="pending">Pendiente</option>
                            <option value="confirmed">Confirmada</option>
                            <option value="active">Activa</option>
                            <option value="cancelled">Cancelada</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
