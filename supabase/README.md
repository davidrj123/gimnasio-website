# Supabase Database & RLS Setup — FITNESS CLUB

Este directorio contiene la migración SQL completa con **Row Level Security (RLS) estricto** y los datos iniciales de planes de membresía.

## Arquitectura de Seguridad

1. **Cero claves en el frontend**: El navegador nunca recibe `SUPABASE_URL`, `SUPABASE_ANON_KEY`, ni `SUPABASE_SERVICE_ROLE_KEY`. Todas las peticiones pasan exclusivamente por nuestra API Backend (`/api/*`).
2. **RLS forzado en todas las tablas** (`ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY`).
3. **Políticas restrictivas (`AS RESTRICTIVE`)**:
   - `membership_plans`: Solo lectura pública de planes activos (`is_active = true`).
   - `enrollments`, `trial_bookings`, `contact_messages`, `audit_logs`: **Acceso directo bloqueado** para `anon` y `authenticated`. Solo el rol de servidor (`service_role`), invocado exclusivamente desde nuestra API Backend tras validación Zod, rate limiting, verificación Origin/CSRF y honeypot anti-bot, puede insertar o leer registros.

## Cómo conectar tu proyecto Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En el **SQL Editor** de Supabase, ejecuta primero `supabase/migrations/001_initial_schema.sql` y después `supabase/seed.sql`.
3. Copia `.env.example` a `.env.local` y completa:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_API_SECRET`
4. Reinicia el servidor (`npm run dev` o `npm run build && npm start`) y verifica `/api/health` → `"storage": "supabase"`.
