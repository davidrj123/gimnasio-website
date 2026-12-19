-- ============================================================================
-- FITNESS CLUB — Initial Membership Plans Seed Data
-- Safe to re-run (idempotent upsert by slug)
-- ============================================================================

INSERT INTO public.membership_plans (
  slug,
  name,
  tagline,
  monthly_price_cents,
  annual_price_cents,
  currency,
  badge,
  is_featured,
  is_active,
  features,
  sort_order
)
VALUES
  (
    'esencial',
    'Esencial',
    'Acceso total a sala de musculación, cardio y zonas de fuerza con horario completo.',
    3900,
    3100,
    'USD',
    NULL,
    false,
    true,
    '[
      "Acceso ilimitado 6:00 AM – 11:00 PM",
      "Zona de fuerza libre y máquinas biomecánicas",
      "Evaluación física inicial InBody",
      "Vestidores premium, lockers y duchas",
      "App de seguimiento de rutinas"
    ]'::jsonb,
    1
  ),
  (
    'pro-performance',
    'Pro Performance',
    'Nuestro plan más elegido: fuerza, clases HIIT ilimitadas y programación mensual personalizada.',
    6900,
    5500,
    'USD',
    'MÁS POPULAR',
    true,
    true,
    '[
      "Todo lo incluido en el plan Esencial",
      "Clases ilimitadas de HIIT, Funcional y Box",
      "Plan de entrenamiento personalizado cada mes",
      "2 sesiones de Coaching 1-a-1 al mes",
      "Acceso a zona de movilidad y recuperación",
      "2 pases de invitado mensuales"
    ]'::jsonb,
    2
  ),
  (
    'elite-vip',
    'Elite VIP',
    'Acompañamiento integral de alto rendimiento con entrenador dedicado, nutrición y recuperación.',
    11900,
    9500,
    'USD',
    'ALTO RENDIMIENTO',
    false,
    true,
    '[
      "Todo lo incluido en Pro Performance",
      "Entrenador personal dedicado (8 sesiones/mes)",
      "Plan nutricional y re-evaluación quincenal",
      "Acceso ilimitado a Sauna, Crioterapia y Recovery",
      "Locker privado permanente y servicio de toallas",
      "Estacionamiento preferencial y pases VIP"
    ]'::jsonb,
    3
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  monthly_price_cents = EXCLUDED.monthly_price_cents,
  annual_price_cents = EXCLUDED.annual_price_cents,
  badge = EXCLUDED.badge,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active,
  features = EXCLUDED.features,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();
