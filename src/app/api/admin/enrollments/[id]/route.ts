import { NextRequest, NextResponse } from "next/server";
import { updateEnrollmentStatusSchema } from "@/lib/validators";
import { NotFoundError, updateEnrollmentStatus } from "@/lib/server/database";
import { checkRateLimit } from "@/lib/server/rate-limit";
import {
  apiSecurityHeaders,
  getClientIp,
  hashIp,
  verifyAdminAuth,
  verifyOrigin,
} from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Origen no autorizado." },
        { status: 403, headers: apiSecurityHeaders() }
      );
    }

    const ipHash = hashIp(getClientIp(request));
    const rate = checkRateLimit(`admin-patch:${ipHash}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Límite de peticiones excedido." },
        { status: 429, headers: apiSecurityHeaders() }
      );
    }

    if (!verifyAdminAuth(request)) {
      return NextResponse.json(
        { ok: false, error: "No autorizado." },
        { status: 401, headers: apiSecurityHeaders() }
      );
    }

    const { id } = await context.params;
    if (!id || id.length > 64) {
      return NextResponse.json(
        { ok: false, error: "ID de inscripción inválido." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateEnrollmentStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Estado inválido." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const updated = await updateEnrollmentStatus(id, parsed.data.status);

    return NextResponse.json(
      { ok: true, enrollment: updated },
      { status: 200, headers: apiSecurityHeaders() }
    );
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 404, headers: apiSecurityHeaders() }
      );
    }
    console.error("[API /admin/enrollments/[id]] Error:", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo actualizar el estado." },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
