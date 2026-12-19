# FITNESS CLUB — Gimnasio Website (Full-Stack)

Sitio web profesional y responsivo (escritorio y móvil) para la inscripción de miembros a un gimnasio, construido con **Next.js (App Router), TypeScript, Tailwind CSS v4, API REST segura y PostgreSQL / Supabase con Row Level Security (RLS) estricto**.

## Diseño y Arquitectura Visual

- **Portada Hero**: Basada en la referencia de Figma (estética oscura obsidiana `#0B0B0D`, tipografía display *Barlow Condensed*, acento dorado atlético `#E5A900`, acento cian `#00B4D8` en el logotipo, botones rectangulares `CONOCER MÁS` e `INSCRÍBETE AHORA`, y barra social inferior derecha; **sin** el paginador inferior izquierdo).
- **Sistema de Layout Editorial**: Inspirado en la arquitectura de `planhat.com/frontier#learn` (barra superior asimétrica con bloque CTA dorado, cuadrícula arquitectónica fija, pestañas índice `01`–`04`, grillas Bento con divisores hairline de `1px`, y sección de conversión asimétrica 50/50 `#inscripcion` / `#learn`).
- **WhatsApp integrado**: Botón flotante accesible, acceso rápido en la barra de navegación, tarjeta concierge en inscripción y confirmación directa por WhatsApp con el código de registro y plan prellenado.

## Seguridad Backend y Supabase RLS

- **Cero API keys en el frontend**: Todas las credenciales (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_API_SECRET`) existen únicamente en el servidor (`src/lib/server/env.ts` con `import "server-only"`).
- **Supabase RLS estricto** (`supabase/migrations/001_initial_schema.sql`):
  - `ENABLE ROW LEVEL SECURITY` y `FORCE ROW LEVEL SECURITY` en las 5 tablas (`membership_plans`, `enrollments`, `trial_bookings`, `contact_messages`, `audit_logs`).
  - Políticas `AS RESTRICTIVE` que bloquean todo acceso directo desde clientes `anon`/`authenticated` a datos personales (PII).
- **Defensas en la API (`/api/*`)**:
  - Validación estricta y sanitización con **Zod**.
  - **Rate Limiting** por IP con ventana deslizante (`429 Too Many Requests`).
  - Verificación de **Origin / CSRF** y campo **Honeypot** anti-bots.
  - Cabeceras HTTP de seguridad (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `HSTS`, `Referrer-Policy`).
  - Panel administrativo (`/admin`) y endpoints `/api/admin/*` protegidos con comparación en tiempo constante (`crypto.timingSafeEqual`).

## Endpoints de la API

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Público | Estado del servicio, motor activo (`supabase` o `local-fallback`) y estado RLS |
| `GET` | `/api/plans` | Público | Catálogo de planes de membresía activos |
| `POST` | `/api/enrollments` | Público (Validado + Rate Limit) | Registra una nueva inscripción y devuelve código `FC-YYYY-XXXXX` |
| `POST` | `/api/trials` | Público (Validado + Rate Limit) | Agenda un pase de prueba gratuito (`TRY-YYYY-XXXXX`) |
| `POST` | `/api/contact` | Público (Validado + Rate Limit) | Registra mensajes de contacto |
| `GET` | `/api/admin/enrollments` | Bearer `ADMIN_API_SECRET` | Lista inscripciones con filtros y métricas KPI |
| `PATCH` | `/api/admin/enrollments/:id` | Bearer `ADMIN_API_SECRET` | Actualiza estado (`pending`, `confirmed`, `active`, `cancelled`) |

## Ejecución Local y Conexión a Supabase

```bash
npm install
npm run dev
```

Para conectar tu proyecto **Supabase**:
1. Ejecuta `supabase/migrations/001_initial_schema.sql` y `supabase/seed.sql` en el SQL Editor de Supabase.
2. Copia `.env.example` a `.env.local` y añade `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `ADMIN_API_SECRET`.
3. Ejecuta las pruebas automatizadas de la API:
   ```bash
   npm run test:api
   ```
