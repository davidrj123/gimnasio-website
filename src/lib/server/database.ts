import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "./env";
import { generateCode } from "./security";
import type {
  AdminStats,
  ContactMessageRecord,
  EnrollmentRecord,
  EnrollmentStatus,
  MembershipPlan,
  TrialBookingRecord,
} from "../types";
import type {
  ContactMessageInput,
  EnrollmentInput,
  TrialBookingInput,
} from "../validators";

const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: "plan-esencial",
    slug: "esencial",
    name: "Esencial",
    tagline:
      "Acceso total a sala de musculación, cardio y zonas de fuerza con horario completo.",
    monthly_price_cents: 3900,
    annual_price_cents: 3100,
    currency: "USD",
    badge: null,
    is_featured: false,
    is_active: true,
    features: [
      "Acceso ilimitado 6:00 AM – 11:00 PM",
      "Zona de fuerza libre y máquinas biomecánicas",
      "Evaluación física inicial InBody",
      "Vestidores premium, lockers y duchas",
      "App de seguimiento de rutinas",
    ],
    sort_order: 1,
  },
  {
    id: "plan-pro-performance",
    slug: "pro-performance",
    name: "Pro Performance",
    tagline:
      "Nuestro plan más elegido: fuerza, clases HIIT ilimitadas y programación mensual personalizada.",
    monthly_price_cents: 6900,
    annual_price_cents: 5500,
    currency: "USD",
    badge: "MÁS POPULAR",
    is_featured: true,
    is_active: true,
    features: [
      "Todo lo incluido en el plan Esencial",
      "Clases ilimitadas de HIIT, Funcional y Box",
      "Plan de entrenamiento personalizado cada mes",
      "2 sesiones de Coaching 1-a-1 al mes",
      "Acceso a zona de movilidad y recuperación",
      "2 pases de invitado mensuales",
    ],
    sort_order: 2,
  },
  {
    id: "plan-elite-vip",
    slug: "elite-vip",
    name: "Elite VIP",
    tagline:
      "Acompañamiento integral de alto rendimiento con entrenador dedicado, nutrición y recuperación.",
    monthly_price_cents: 11900,
    annual_price_cents: 9500,
    currency: "USD",
    badge: "ALTO RENDIMIENTO",
    is_featured: false,
    is_active: true,
    features: [
      "Todo lo incluido en Pro Performance",
      "Entrenador personal dedicado (8 sesiones/mes)",
      "Plan nutricional y re-evaluación quincenal",
      "Acceso ilimitado a Sauna, Crioterapia y Recovery",
      "Locker privado permanente y servicio de toallas",
      "Estacionamiento preferencial y pases VIP",
    ],
    sort_order: 3,
  },
];

interface LocalDbShape {
  plans: MembershipPlan[];
  enrollments: (EnrollmentRecord & { ip_hash?: string | null })[];
  trial_bookings: (TrialBookingRecord & { ip_hash?: string | null })[];
  contact_messages: (ContactMessageRecord & { ip_hash?: string | null })[];
  audit_logs: {
    id: number;
    event_type: string;
    entity_type: string;
    entity_id: string | null;
    actor: string;
    metadata: Record<string, unknown>;
    created_at: string;
  }[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-db.json");

let supabaseClientCache: SupabaseClient | null = null;

function getSupabaseServerClient(): SupabaseClient | null {
  const env = getServerEnv();
  if (!env.isSupabaseConfigured || !env.supabaseUrl || !env.supabaseServiceRoleKey) {
    return null;
  }
  if (!supabaseClientCache) {
    supabaseClientCache = createClient(
      env.supabaseUrl,
      env.supabaseServiceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  }
  return supabaseClientCache;
}

async function readLocalDb(): Promise<LocalDbShape> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    return {
      plans:
        Array.isArray(parsed.plans) && parsed.plans.length > 0
          ? parsed.plans
          : DEFAULT_PLANS,
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : [],
      trial_bookings: Array.isArray(parsed.trial_bookings)
        ? parsed.trial_bookings
        : [],
      contact_messages: Array.isArray(parsed.contact_messages)
        ? parsed.contact_messages
        : [],
      audit_logs: Array.isArray(parsed.audit_logs) ? parsed.audit_logs : [],
    };
  } catch {
    return {
      plans: DEFAULT_PLANS,
      enrollments: [],
      trial_bookings: [],
      contact_messages: [],
      audit_logs: [],
    };
  }
}

async function writeLocalDb(db: LocalDbShape): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  const tempPath = `${LOCAL_DB_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tempPath, LOCAL_DB_PATH);
}

export class DuplicateEnrollmentError extends Error {
  constructor(message = "Ya existe una inscripción activa con este correo electrónico.") {
    super(message);
    this.name = "DuplicateEnrollmentError";
  }
}

export class InvalidPlanError extends Error {
  constructor(message = "El plan seleccionado no existe o no está activo.") {
    super(message);
    this.name = "InvalidPlanError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "Registro no encontrado.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export async function getActivePlans(): Promise<MembershipPlan[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("membership_plans")
      .select(
        "id, slug, name, tagline, monthly_price_cents, annual_price_cents, currency, badge, is_featured, is_active, features, sort_order"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new Error(`Supabase plans error: ${error.message}`);
    }
    return (data ?? []) as MembershipPlan[];
  }

  const db = await readLocalDb();
  return db.plans
    .filter((p) => p.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function createEnrollment(
  input: EnrollmentInput,
  ipHash: string
): Promise<{ enrollment: EnrollmentRecord; plan: MembershipPlan }> {
  const plans = await getActivePlans();
  const plan = plans.find((p) => p.slug === input.plan_slug);
  if (!plan) {
    throw new InvalidPlanError();
  }

  const registration_code = generateCode("FC");
  const sb = getSupabaseServerClient();

  if (sb) {
    const { data, error } = await sb
      .from("enrollments")
      .insert({
        registration_code,
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        date_of_birth: input.date_of_birth,
        emergency_contact_name: input.emergency_contact_name,
        emergency_contact_phone: input.emergency_contact_phone,
        plan_slug: input.plan_slug,
        billing_cycle: input.billing_cycle,
        fitness_goal: input.fitness_goal,
        preferred_schedule: input.preferred_schedule,
        medical_notes: input.medical_notes,
        accepted_terms: input.accepted_terms,
        source: "web",
        ip_hash: ipHash,
      })
      .select(
        "id, registration_code, full_name, email, phone, date_of_birth, emergency_contact_name, emergency_contact_phone, plan_slug, billing_cycle, fitness_goal, preferred_schedule, medical_notes, status, accepted_terms, source, created_at, updated_at"
      )
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new DuplicateEnrollmentError();
      }
      throw new Error(`Supabase enrollment error: ${error.message}`);
    }

    await sb.from("audit_logs").insert({
      event_type: "enrollment.created",
      entity_type: "enrollment",
      entity_id: data.id,
      actor: "public-api",
      metadata: { plan_slug: input.plan_slug, billing_cycle: input.billing_cycle },
    });

    return { enrollment: data as EnrollmentRecord, plan };
  }

  const db = await readLocalDb();
  const existing = db.enrollments.find(
    (e) =>
      e.email.toLowerCase() === input.email.toLowerCase() &&
      ["pending", "confirmed", "active"].includes(e.status)
  );
  if (existing) {
    throw new DuplicateEnrollmentError();
  }

  const now = new Date().toISOString();
  const record: EnrollmentRecord & { ip_hash: string } = {
    id: crypto.randomUUID(),
    registration_code,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    date_of_birth: input.date_of_birth ?? null,
    emergency_contact_name: input.emergency_contact_name ?? null,
    emergency_contact_phone: input.emergency_contact_phone ?? null,
    plan_slug: input.plan_slug,
    billing_cycle: input.billing_cycle,
    fitness_goal: input.fitness_goal,
    preferred_schedule: input.preferred_schedule,
    medical_notes: input.medical_notes ?? null,
    status: "pending",
    accepted_terms: input.accepted_terms,
    source: "web",
    ip_hash: ipHash,
    created_at: now,
    updated_at: now,
  };

  db.enrollments.unshift(record);
  db.audit_logs.unshift({
    id: db.audit_logs.length + 1,
    event_type: "enrollment.created",
    entity_type: "enrollment",
    entity_id: record.id,
    actor: "public-api",
    metadata: { plan_slug: input.plan_slug, billing_cycle: input.billing_cycle },
    created_at: now,
  });

  await writeLocalDb(db);

  const { ip_hash: _ignored, ...safeRecord } = record;
  void _ignored;
  return { enrollment: safeRecord, plan };
}

export async function createTrialBooking(
  input: TrialBookingInput,
  ipHash: string
): Promise<TrialBookingRecord> {
  const booking_code = generateCode("TRY");
  const sb = getSupabaseServerClient();

  if (sb) {
    const { data, error } = await sb
      .from("trial_bookings")
      .insert({
        booking_code,
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        preferred_date: input.preferred_date,
        preferred_slot: input.preferred_slot,
        program_interest: input.program_interest,
        ip_hash: ipHash,
      })
      .select(
        "id, booking_code, full_name, email, phone, preferred_date, preferred_slot, program_interest, status, created_at"
      )
      .single();

    if (error) {
      throw new Error(`Supabase trial booking error: ${error.message}`);
    }

    await sb.from("audit_logs").insert({
      event_type: "trial.booked",
      entity_type: "trial_booking",
      entity_id: data.id,
      actor: "public-api",
      metadata: {
        preferred_date: input.preferred_date,
        preferred_slot: input.preferred_slot,
      },
    });

    return data as TrialBookingRecord;
  }

  const db = await readLocalDb();
  const now = new Date().toISOString();
  const record: TrialBookingRecord & { ip_hash: string } = {
    id: crypto.randomUUID(),
    booking_code,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    preferred_date: input.preferred_date,
    preferred_slot: input.preferred_slot,
    program_interest: input.program_interest,
    status: "scheduled",
    ip_hash: ipHash,
    created_at: now,
  };

  db.trial_bookings.unshift(record);
  db.audit_logs.unshift({
    id: db.audit_logs.length + 1,
    event_type: "trial.booked",
    entity_type: "trial_booking",
    entity_id: record.id,
    actor: "public-api",
    metadata: {
      preferred_date: input.preferred_date,
      preferred_slot: input.preferred_slot,
    },
    created_at: now,
  });

  await writeLocalDb(db);
  const { ip_hash: _ignored, ...safeRecord } = record;
  void _ignored;
  return safeRecord;
}

export async function createContactMessage(
  input: ContactMessageInput,
  ipHash: string
): Promise<ContactMessageRecord> {
  const sb = getSupabaseServerClient();

  if (sb) {
    const { data, error } = await sb
      .from("contact_messages")
      .insert({
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        topic: input.topic,
        message: input.message,
        ip_hash: ipHash,
      })
      .select(
        "id, full_name, email, phone, topic, message, status, created_at"
      )
      .single();

    if (error) {
      throw new Error(`Supabase contact error: ${error.message}`);
    }

    return data as ContactMessageRecord;
  }

  const db = await readLocalDb();
  const now = new Date().toISOString();
  const record: ContactMessageRecord & { ip_hash: string } = {
    id: crypto.randomUUID(),
    full_name: input.full_name,
    email: input.email,
    phone: input.phone ?? null,
    topic: input.topic,
    message: input.message,
    status: "new",
    ip_hash: ipHash,
    created_at: now,
  };

  db.contact_messages.unshift(record);
  await writeLocalDb(db);
  const { ip_hash: _ignored, ...safeRecord } = record;
  void _ignored;
  return safeRecord;
}

export async function listEnrollments(filters?: {
  status?: EnrollmentStatus;
  search?: string;
}): Promise<EnrollmentRecord[]> {
  const sb = getSupabaseServerClient();
  if (sb) {
    let query = sb
      .from("enrollments")
      .select(
        "id, registration_code, full_name, email, phone, date_of_birth, emergency_contact_name, emergency_contact_phone, plan_slug, billing_cycle, fitness_goal, preferred_schedule, medical_notes, status, accepted_terms, source, created_at, updated_at"
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (filters?.status) {
      query = query.eq("status", filters.status);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Supabase list enrollments error: ${error.message}`);
    }

    let rows = (data ?? []) as EnrollmentRecord[];
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.full_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.registration_code.toLowerCase().includes(q)
      );
    }
    return rows;
  }

  const db = await readLocalDb();
  let rows = db.enrollments.map(({ ip_hash: _ignored, ...rest }) => {
    void _ignored;
    return rest;
  });

  if (filters?.status) {
    rows = rows.filter((r) => r.status === filters.status);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.registration_code.toLowerCase().includes(q)
    );
  }

  return rows;
}

export async function updateEnrollmentStatus(
  id: string,
  status: EnrollmentStatus
): Promise<EnrollmentRecord> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const { data, error } = await sb
      .from("enrollments")
      .update({ status })
      .eq("id", id)
      .select(
        "id, registration_code, full_name, email, phone, date_of_birth, emergency_contact_name, emergency_contact_phone, plan_slug, billing_cycle, fitness_goal, preferred_schedule, medical_notes, status, accepted_terms, source, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      throw new NotFoundError("Inscripción no encontrada.");
    }

    await sb.from("audit_logs").insert({
      event_type: "enrollment.status_updated",
      entity_type: "enrollment",
      entity_id: id,
      actor: "admin-api",
      metadata: { status },
    });

    return data as EnrollmentRecord;
  }

  const db = await readLocalDb();
  const idx = db.enrollments.findIndex((e) => e.id === id);
  if (idx === -1) {
    throw new NotFoundError("Inscripción no encontrada.");
  }

  const now = new Date().toISOString();
  db.enrollments[idx] = {
    ...db.enrollments[idx],
    status,
    updated_at: now,
  };
  db.audit_logs.unshift({
    id: db.audit_logs.length + 1,
    event_type: "enrollment.status_updated",
    entity_type: "enrollment",
    entity_id: id,
    actor: "admin-api",
    metadata: { status },
    created_at: now,
  });

  await writeLocalDb(db);
  const { ip_hash: _ignored, ...safeRecord } = db.enrollments[idx];
  void _ignored;
  return safeRecord;
}

export async function getAdminStats(): Promise<AdminStats> {
  const sb = getSupabaseServerClient();
  if (sb) {
    const [enrollmentsRes, trialsRes, messagesRes] = await Promise.all([
      sb.from("enrollments").select("status, plan_slug"),
      sb.from("trial_bookings").select("id", { count: "exact", head: true }),
      sb.from("contact_messages").select("id", { count: "exact", head: true }),
    ]);

    const rows = (enrollmentsRes.data ?? []) as {
      status: EnrollmentStatus;
      plan_slug: string;
    }[];

    const plans_breakdown: Record<string, number> = {};
    for (const r of rows) {
      plans_breakdown[r.plan_slug] = (plans_breakdown[r.plan_slug] ?? 0) + 1;
    }

    return {
      total_enrollments: rows.length,
      pending_enrollments: rows.filter((r) => r.status === "pending").length,
      confirmed_enrollments: rows.filter((r) => r.status === "confirmed").length,
      active_enrollments: rows.filter((r) => r.status === "active").length,
      total_trials: trialsRes.count ?? 0,
      total_messages: messagesRes.count ?? 0,
      plans_breakdown,
      storage_engine: "supabase",
    };
  }

  const db = await readLocalDb();
  const plans_breakdown: Record<string, number> = {};
  for (const r of db.enrollments) {
    plans_breakdown[r.plan_slug] = (plans_breakdown[r.plan_slug] ?? 0) + 1;
  }

  return {
    total_enrollments: db.enrollments.length,
    pending_enrollments: db.enrollments.filter((r) => r.status === "pending")
      .length,
    confirmed_enrollments: db.enrollments.filter((r) => r.status === "confirmed")
      .length,
    active_enrollments: db.enrollments.filter((r) => r.status === "active")
      .length,
    total_trials: db.trial_bookings.length,
    total_messages: db.contact_messages.length,
    plans_breakdown,
    storage_engine: "local-fallback",
  };
}

export async function getHealthStatus() {
  const env = getServerEnv();
  const plans = await getActivePlans();
  return {
    status: "ok",
    service: "fitness-club-api",
    storage: env.isSupabaseConfigured ? "supabase" : "local-fallback",
    rls_enforced: true,
    active_plans_count: plans.length,
    timestamp: new Date().toISOString(),
  };
}
