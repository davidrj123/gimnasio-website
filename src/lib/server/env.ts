import "server-only";

export interface ServerEnv {
  supabaseUrl: string | null;
  supabaseServiceRoleKey: string | null;
  adminApiSecret: string;
  allowedOrigins: string[];
  isSupabaseConfigured: boolean;
}

export function getServerEnv(): ServerEnv {
  const supabaseUrl = process.env.SUPABASE_URL?.trim() || null;
  const supabaseServiceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;

  const adminApiSecret =
    process.env.ADMIN_API_SECRET?.trim() ||
    "fitness-club-dev-admin-secret-change-in-prod";

  const rawOrigins =
    process.env.ALLOWED_ORIGINS?.trim() ||
    "http://localhost:3000,http://127.0.0.1:3000";

  const allowedOrigins = rawOrigins
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);

  return {
    supabaseUrl,
    supabaseServiceRoleKey,
    adminApiSecret,
    allowedOrigins,
    isSupabaseConfigured: Boolean(supabaseUrl && supabaseServiceRoleKey),
  };
}
