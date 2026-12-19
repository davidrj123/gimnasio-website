-- ============================================================================
-- FITNESS CLUB — Initial PostgreSQL Schema & Strict Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL 15+
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper trigger: automatically update updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. Membership Plans (publicly readable active catalog, admin-only writes)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 80),
  tagline text NOT NULL CHECK (char_length(tagline) BETWEEN 4 AND 220),
  monthly_price_cents integer NOT NULL CHECK (monthly_price_cents >= 0),
  annual_price_cents integer NOT NULL CHECK (annual_price_cents >= 0),
  currency text NOT NULL DEFAULT 'USD' CHECK (char_length(currency) = 3),
  badge text,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_membership_plans_updated_at
  BEFORE UPDATE ON public.membership_plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Member Enrollments (STRICT PRIVATE — service_role API only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code text UNIQUE NOT NULL,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 25),
  date_of_birth date,
  emergency_contact_name text,
  emergency_contact_phone text,
  plan_slug text NOT NULL REFERENCES public.membership_plans(slug) ON UPDATE CASCADE,
  billing_cycle text NOT NULL CHECK (billing_cycle IN ('monthly', 'annual')),
  fitness_goal text NOT NULL CHECK (fitness_goal IN ('fuerza', 'hipertrofia', 'perdida_grasa', 'rendimiento', 'salud_general')),
  preferred_schedule text NOT NULL CHECK (preferred_schedule IN ('manana', 'mediodia', 'tarde', 'noche', 'flexible')),
  medical_notes text CHECK (medical_notes IS NULL OR char_length(medical_notes) <= 500),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'active', 'cancelled')),
  accepted_terms boolean NOT NULL CHECK (accepted_terms = true),
  source text NOT NULL DEFAULT 'web',
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_enrollments_active_email
  ON public.enrollments (lower(email))
  WHERE status IN ('pending', 'confirmed', 'active');

CREATE INDEX IF NOT EXISTS idx_enrollments_status_created
  ON public.enrollments (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enrollments_plan_slug
  ON public.enrollments (plan_slug);

CREATE TRIGGER trg_enrollments_updated_at
  BEFORE UPDATE ON public.enrollments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Trial Pass Bookings (STRICT PRIVATE — service_role API only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.trial_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code text UNIQUE NOT NULL,
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 25),
  preferred_date date NOT NULL,
  preferred_slot text NOT NULL CHECK (preferred_slot IN ('07:00', '09:00', '12:00', '17:00', '19:00')),
  program_interest text NOT NULL CHECK (char_length(program_interest) BETWEEN 2 AND 80),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trial_bookings_date_slot
  ON public.trial_bookings (preferred_date, preferred_slot);

-- ----------------------------------------------------------------------------
-- 4. Contact Messages (STRICT PRIVATE — service_role API only)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone text,
  topic text NOT NULL CHECK (char_length(topic) BETWEEN 2 AND 80),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 1500),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'archived')),
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status
  ON public.contact_messages (status, created_at DESC);

-- ----------------------------------------------------------------------------
-- 5. Audit Logs (STRICT PRIVATE — append-only via service_role API)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id bigserial PRIMARY KEY,
  event_type text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  actor text NOT NULL DEFAULT 'api',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created
  ON public.audit_logs (created_at DESC);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (RLS) & LEAST-PRIVILEGE PERMISSIONS
-- ============================================================================

-- Revoke broad default privileges from public/anon/authenticated
REVOKE ALL ON public.membership_plans FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.enrollments FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.trial_bookings FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.contact_messages FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.audit_logs FROM PUBLIC, anon, authenticated;

-- Enable and FORCE RLS on every single table
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_plans FORCE ROW LEVEL SECURITY;

ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments FORCE ROW LEVEL SECURITY;

ALTER TABLE public.trial_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trial_bookings FORCE ROW LEVEL SECURITY;

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages FORCE ROW LEVEL SECURITY;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

-- ONLY membership_plans allows public read-only access to active plans
GRANT SELECT ON public.membership_plans TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read active membership plans" ON public.membership_plans;
CREATE POLICY "Public can read active membership plans"
  ON public.membership_plans
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Explicitly deny all direct client access to PII / operational tables.
-- All writes and admin reads MUST go through our server-side Backend API
-- authenticated with SUPABASE_SERVICE_ROLE_KEY (never exposed to the frontend).
DROP POLICY IF EXISTS "Deny all anon access to enrollments" ON public.enrollments;
CREATE POLICY "Deny all anon access to enrollments"
  ON public.enrollments
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all anon access to trial_bookings" ON public.trial_bookings;
CREATE POLICY "Deny all anon access to trial_bookings"
  ON public.trial_bookings
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all anon access to contact_messages" ON public.contact_messages;
CREATE POLICY "Deny all anon access to contact_messages"
  ON public.contact_messages
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

DROP POLICY IF EXISTS "Deny all anon access to audit_logs" ON public.audit_logs;
CREATE POLICY "Deny all anon access to audit_logs"
  ON public.audit_logs
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- Ensure service_role retains full server-side administrative access
GRANT ALL ON public.membership_plans TO service_role;
GRANT ALL ON public.enrollments TO service_role;
GRANT ALL ON public.trial_bookings TO service_role;
GRANT ALL ON public.contact_messages TO service_role;
GRANT ALL ON public.audit_logs TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.audit_logs_id_seq TO service_role;
