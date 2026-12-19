import { NextRequest, NextResponse } from "next/server";
import { enrollmentInputSchema } from "@/lib/validators";
import {
  createEnrollment,
  DuplicateEnrollmentError,
  InvalidPlanError,
} from "@/lib/server/database";
import { checkRateLimit } from "@/lib/server/rate-limit";
import {
  apiSecurityHeaders,
  getClientIp,
  hashIp,
  verifyOrigin,
} from "@/lib/server/security";

export const dynamic = "force-dynamic";

// Explicitly block public listing of enrollments (PII protection)
export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      error: "Acceso denegado. Usa /api/admin/enrollments con autenticación.",
    },
    { status: 401, headers: apiSecurityHeaders() }
  );
}

export async function POST(request: NextRequest) {
  try {
    if (!verifyOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Origen de solicitud no autorizado." },
        { status: 403, headers: apiSecurityHeaders() }
      );
    }

    const clientIp = getClientIp(request);
    const ipHash = hashIp(clientIp);
    const rate = checkRateLimit(`enrollments:${ipHash}`, 8, 60_000);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Has realizado demasiados intentos. Por favor espera un momento antes de volver a intentarlo.",
        },
        {
          status: 429,
          headers: apiSecurityHeaders({
            "Retry-After": String(rate.retryAfterSeconds),
          }),
        }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Cuerpo JSON inválido." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const parsed = enrollmentInputSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] ? String(issue.path[0]) : "form";
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          ok: false,
          error: "Revisa los campos marcados en el formulario.",
          fieldErrors,
        },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    // Silent rejection for automated bots that fill the hidden honeypot field
    if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "Solicitud rechazada por verificación anti-spam." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const { enrollment, plan } = await createEnrollment(parsed.data, ipHash);

    const priceCents =
      enrollment.billing_cycle === "annual"
        ? plan.annual_price_cents
        : plan.monthly_price_cents;

    return NextResponse.json(
      {
        ok: true,
        message: "¡Inscripción registrada con éxito!",
        enrollment: {
          id: enrollment.id,
          registration_code: enrollment.registration_code,
          full_name: enrollment.full_name,
          email: enrollment.email,
          plan_slug: enrollment.plan_slug,
          plan_name: plan.name,
          billing_cycle: enrollment.billing_cycle,
          price_usd: Math.round(priceCents / 100),
          status: enrollment.status,
          created_at: enrollment.created_at,
        },
      },
      { status: 201, headers: apiSecurityHeaders() }
    );
  } catch (error) {
    if (error instanceof DuplicateEnrollmentError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 409, headers: apiSecurityHeaders() }
      );
    }
    if (error instanceof InvalidPlanError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }
    console.error("[API /enrollments] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Ocurrió un error interno al procesar tu inscripción.",
      },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
