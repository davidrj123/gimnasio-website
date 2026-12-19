export type BillingCycle = "monthly" | "annual";

export type FitnessGoal =
  | "fuerza"
  | "hipertrofia"
  | "perdida_grasa"
  | "rendimiento"
  | "salud_general";

export type PreferredSchedule =
  | "manana"
  | "mediodia"
  | "tarde"
  | "noche"
  | "flexible";

export type EnrollmentStatus = "pending" | "confirmed" | "active" | "cancelled";

export interface MembershipPlan {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  monthly_price_cents: number;
  annual_price_cents: number;
  currency: string;
  badge: string | null;
  is_featured: boolean;
  is_active: boolean;
  features: string[];
  sort_order: number;
}

export interface EnrollmentRecord {
  id: string;
  registration_code: string;
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  plan_slug: string;
  billing_cycle: BillingCycle;
  fitness_goal: FitnessGoal;
  preferred_schedule: PreferredSchedule;
  medical_notes: string | null;
  status: EnrollmentStatus;
  accepted_terms: boolean;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface TrialBookingRecord {
  id: string;
  booking_code: string;
  full_name: string;
  email: string;
  phone: string;
  preferred_date: string;
  preferred_slot: "07:00" | "09:00" | "12:00" | "17:00" | "19:00";
  program_interest: string;
  status: "scheduled" | "completed" | "cancelled";
  created_at: string;
}

export interface ContactMessageRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  status: "new" | "replied" | "archived";
  created_at: string;
}

export interface AdminStats {
  total_enrollments: number;
  pending_enrollments: number;
  confirmed_enrollments: number;
  active_enrollments: number;
  total_trials: number;
  total_messages: number;
  plans_breakdown: Record<string, number>;
  storage_engine: "supabase" | "local-fallback";
}
