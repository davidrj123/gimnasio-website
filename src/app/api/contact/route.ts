import { NextRequest, NextResponse } from "next/server";
import { contactMessageInputSchema } from "@/lib/validators";
import { createContactMessage } from "@/lib/server/database";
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
    const rate = checkRateLimit(`contact:${ipHash}`, 6, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Demasiados mensajes enviados. Espera un momento.",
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

    const parsed = contactMessageInputSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] ? String(issue.path[0]) : "form";
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        { ok: false, error: "Revisa los campos del mensaje.", fieldErrors },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
      return NextResponse.json(
        { ok: false, error: "Solicitud rechazada por verificación anti-spam." },
        { status: 400, headers: apiSecurityHeaders() }
      );
    }

    const saved = await createContactMessage(parsed.data, ipHash);

    return NextResponse.json(
      {
        ok: true,
        message: "Mensaje recibido. Nuestro equipo te contactará pronto.",
        contact: {
          id: saved.id,
          topic: saved.topic,
          created_at: saved.created_at,
        },
      },
      { status: 201, headers: apiSecurityHeaders() }
    );
  } catch (error) {
    console.error("[API /contact] Error:", error);
    return NextResponse.json(
      { ok: false, error: "Error al enviar el mensaje." },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
