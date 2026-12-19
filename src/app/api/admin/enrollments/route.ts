import { NextRequest, NextResponse } from "next/server";
import { getAdminStats, listEnrollments } from "@/lib/server/database";
import { checkRateLimit } from "@/lib/server/rate-limit";
import {
  apiSecurityHeaders,
  getClientIp,
  hashIp,
  verifyAdminAuth,
} from "@/lib/server/security";
import type { EnrollmentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: EnrollmentStatus[] = [
  "pending",
  "confirmed",
  "active",
  "cancelled",
];

export async function GET(request: NextRequest) {
  try {
    const ipHash = hashIp(getClientIp(request));
    const rate = checkRateLimit(`admin:${ipHash}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Límite de peticiones excedido." },
        {
          status: 429,
          headers: apiSecurityHeaders({
            "Retry-After": String(rate.retryAfterSeconds),
          }),
        }
      );
    }

    if (!verifyAdminAuth(request)) {
      return NextResponse.json(
        { ok: false, error: "No autorizado. Token administrativo inválido." },
        { status: 401, headers: apiSecurityHeaders() }
      );
    }

    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status") as EnrollmentStatus | null;
    const searchParam = url.searchParams.get("search") ?? undefined;

    const status =
      statusParam && ALLOWED_STATUSES.includes(statusParam)
        ? statusParam
        : undefined;

    const [enrollments, stats] = await Promise.all([
      listEnrollments({ status, search: searchParam }),
      getAdminStats(),
    ]);

    return NextResponse.json(
      {
        ok: true,
        stats,
        enrollments,
      },
      { status: 200, headers: apiSecurityHeaders() }
    );
  } catch (error) {
    console.error("[API /admin/enrollments] Error:", error);
    return NextResponse.json(
      { ok: false, error: "Error al cargar las inscripciones." },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
