import { NextRequest, NextResponse } from "next/server";
import { trialBookingInputSchema } from "@/lib/validators";
import { createTrialBooking } from "@/lib/server/database";
import { checkRateLimit } from "@/lib/server/rate-limit";
import {
  apiSecurityHeaders,
  getClientIp,
  hashIp,
  verifyOrigin,
} from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    if (!verifyOrigin(request)) {
      return NextResponse.json(
        { ok: false, error: "Origen de solicitud no autorizado." },
        { status: 403, headers: apiSecurityHeaders() }
      );
    }

    const ipHash = hashIp(getClientIp(request));
    const rate = checkRateLimit(`trials:${ipHash}`, 8, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Demasiadas solicitudes. Intenta nuevamente en unos segundos.",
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

    const parsed = trialBookingInputSchema.safeParse(body);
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
          error: "Revisa los datos de tu pase de prueba.",
          fieldErrors,
        },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "Solicitud rechazada por verificación anti-spam." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const booking = await createTrialBooking(parsed.data, ipHash);

    return NextResponse.json(
      {
        ok: true,
        message: "¡Tu pase de prueba gratuito ha sido reservado!",
        booking: {
          id: booking.id,
          booking_code: booking.booking_code,
          full_name: booking.full_name,
          preferred_date: booking.preferred_date,
          preferred_slot: booking.preferred_slot,
          program_interest: booking.program_interest,
          status: booking.status,
        },
      },
      { status: 201, headers: apiSecurityHeaders() }
    );
  } catch (error) {
    console.error("[API /trials] Error:", error);
    return NextResponse.json(
      { ok: false, error: "No pudimos agendar tu pase de prueba." },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
