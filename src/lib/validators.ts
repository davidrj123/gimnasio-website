import { z } from "zod";

const stripUnsafe = (val: string) =>
  val
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim();

const phoneRegex = /^[+\d][\d\s\-()]{6,22}$/;

export const enrollmentInputSchema = z.object({
  full_name: z
    .string()
    .transform(stripUnsafe)
    .pipe(
      z
        .string()
        .min(2, "Ingresa tu nombre completo (mínimo 2 caracteres).")
        .max(120, "El nombre no puede superar los 120 caracteres.")
    ),
  email: z
    .string()
    .transform((v) => stripUnsafe(v).toLowerCase())
    .pipe(
      z
        .string()
        .email("Ingresa un correo electrónico válido.")
        .max(160, "El correo es demasiado largo.")
    ),
  phone: z
    .string()
    .transform(stripUnsafe)
    .pipe(
      z
        .string()
        .min(7, "Ingresa un número de teléfono o WhatsApp válido.")
        .max(25, "El número telefónico es demasiado largo.")
        .regex(phoneRegex, "Formato de teléfono inválido. Usa dígitos y opcionalmente +.")
    ),
  date_of_birth: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== "" ? v.trim() : null))
    .refine(
      (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "La fecha de nacimiento debe tener formato YYYY-MM-DD."
    ),
  emergency_contact_name: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== "" ? stripUnsafe(v) : null))
    .refine((v) => !v || v.length <= 120, "Nombre de contacto demasiado largo."),
  emergency_contact_phone: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== "" ? stripUnsafe(v) : null))
    .refine(
      (v) => !v || (v.length >= 7 && v.length <= 25 && phoneRegex.test(v)),
      "Teléfono de emergencia inválido."
    ),
  plan_slug: z
    .string()
    .transform((v) => stripUnsafe(v).toLowerCase())
    .pipe(
      z
        .string()
        .regex(/^[a-z0-9-]+$/, "Selecciona un plan de membresía válido.")
    ),
  billing_cycle: z.enum(["monthly", "annual"], {
    message: "Selecciona un ciclo de facturación (mensual o anual).",
  }),
  fitness_goal: z.enum(
    ["fuerza", "hipertrofia", "perdida_grasa", "rendimiento", "salud_general"],
    {
      message: "Selecciona tu objetivo principal de entrenamiento.",
    }
  ),
  preferred_schedule: z.enum(
    ["manana", "mediodia", "tarde", "noche", "flexible"],
    {
      message: "Selecciona tu horario preferido.",
    }
  ),
  medical_notes: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== "" ? stripUnsafe(v) : null))
    .refine((v) => !v || v.length <= 500, "Las notas médicas no pueden superar 500 caracteres."),
  accepted_terms: z.literal(true, {
    message: "Debes aceptar los términos y el reglamento del gimnasio para inscribirte.",
  }),
  // Invisible honeypot field — bots fill it, humans leave it blank
  website_url: z.string().optional().default(""),
});

export const trialBookingInputSchema = z.object({
  full_name: z
    .string()
    .transform(stripUnsafe)
    .pipe(z.string().min(2, "Ingresa tu nombre completo.").max(120)),
  email: z
    .string()
    .transform((v) => stripUnsafe(v).toLowerCase())
    .pipe(z.string().email("Correo electrónico inválido.").max(160)),
  phone: z
    .string()
    .transform(stripUnsafe)
    .pipe(
      z
        .string()
        .min(7, "Ingresa un teléfono válido.")
        .max(25)
        .regex(phoneRegex, "Formato de teléfono inválido.")
    ),
  preferred_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida."),
  preferred_slot: z.enum(["07:00", "09:00", "12:00", "17:00", "19:00"], {
    message: "Selecciona un horario disponible.",
  }),
  program_interest: z
    .string()
    .transform(stripUnsafe)
    .pipe(z.string().min(2, "Selecciona un programa.").max(80)),
  website_url: z.string().optional().default(""),
});

export const contactMessageInputSchema = z.object({
  full_name: z
    .string()
    .transform(stripUnsafe)
    .pipe(z.string().min(2, "Ingresa tu nombre.").max(120)),
  email: z
    .string()
    .transform((v) => stripUnsafe(v).toLowerCase())
    .pipe(z.string().email("Correo inválido.").max(160)),
  phone: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim() !== "" ? stripUnsafe(v) : null))
    .refine(
      (v) => !v || (v.length >= 7 && v.length <= 25 && phoneRegex.test(v)),
      "Teléfono inválido."
    ),
  topic: z
    .string()
    .transform(stripUnsafe)
    .pipe(z.string().min(2, "Selecciona un asunto.").max(80)),
  message: z
    .string()
    .transform(stripUnsafe)
    .pipe(
      z
        .string()
        .min(10, "Cuéntanos un poco más (mínimo 10 caracteres).")
        .max(1500, "El mensaje no puede superar los 1500 caracteres.")
    ),
  website_url: z.string().optional().default(""),
});

export const updateEnrollmentStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "active", "cancelled"], {
    message: "Estado de inscripción inválido.",
  }),
});

export type EnrollmentInput = z.infer<typeof enrollmentInputSchema>;
export type TrialBookingInput = z.infer<typeof trialBookingInputSchema>;
export type ContactMessageInput = z.infer<typeof contactMessageInputSchema>;
