import { NextResponse } from "next/server";
import { getHealthStatus } from "@/lib/server/database";
import { apiSecurityHeaders } from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const health = await getHealthStatus();
    return NextResponse.json(health, {
      status: 200,
      headers: apiSecurityHeaders(),
    });
  } catch (error) {
    console.error("[API /health] Error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "No se pudo verificar el estado del servicio.",
      },
      { status: 500, headers: apiSecurityHeaders() }
    );
  }
}
