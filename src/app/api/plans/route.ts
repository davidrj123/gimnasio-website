import { NextResponse } from "next/server";
import { getActivePlans } from "@/lib/server/database";
import { apiSecurityHeaders } from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const plans = await getActivePlans();
    return NextResponse.json(
      {
        ok: true,
        plans,
      },
      {
        status: 200,
        headers: apiSecurityHeaders({
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        }),
      }
    );
  } catch (error) {
    console.error("[API /plans] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "No se pudieron cargar los planes de membresía.",
      },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
