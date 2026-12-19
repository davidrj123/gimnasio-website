import "server-only";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { getServerEnv } from "./env";

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  const { adminApiSecret } = getServerEnv();
  return crypto
    .createHmac("sha256", adminApiSecret)
    .update(ip)
    .digest("hex")
    .slice(0, 32);
}

export function generateCode(prefix: string): string {
  const year = new Date().getFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(5);
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function verifyOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  // Same-origin / server-to-server / curl requests without Origin header are allowed
  // only if Sec-Fetch-Site is not cross-site
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite === "cross-site") {
    return false;
  }
  if (!origin) {
    return true;
  }

  const normalizedOrigin = origin.replace(/\/$/, "");
  const host = request.headers.get("host");
  if (
    host &&
    (normalizedOrigin === `http://${host}` ||
      normalizedOrigin === `https://${host}`)
  ) {
    return true;
  }

  const { allowedOrigins } = getServerEnv();
  return allowedOrigins.includes(normalizedOrigin);
}

export function verifyAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }

  const providedToken = authHeader.slice(7).trim();
  const { adminApiSecret } = getServerEnv();

  if (!providedToken || !adminApiSecret) {
    return false;
  }

  const providedBuf = Buffer.from(providedToken, "utf8");
  const expectedBuf = Buffer.from(adminApiSecret, "utf8");

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export function apiSecurityHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    ...extra,
  };
}
