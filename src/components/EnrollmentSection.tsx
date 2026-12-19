"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  Loader2,
  ChevronDown,
} from "lucide-react";
import type {
  BillingCycle,
  FitnessGoal,
  MembershipPlan,
  PreferredSchedule,
} from "@/lib/types";
import {
  buildEnrollmentWhatsAppUrl,
  buildGeneralWhatsAppUrl,
} from "@/lib/whatsapp";

interface EnrollmentSectionProps {
  plans: MembershipPlan[];
  selectedPlanSlug: string;
  billingCycle: BillingCycle;
  selectedGoal: FitnessGoal;
  onPlanChange: (slug: string) => void;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onGoalChange: (goal: FitnessGoal) => void;
}

interface EnrollmentReceipt {
  registration_code: string;
  full_name: string;
  email: string;
  plan_name: string;
  billing_cycle: BillingCycle;
  price_usd: number;
}

interface TrialReceipt {
  booking_code: string;
  full_name: string;
  preferred_date: string;
  preferred_slot: string;
  program_interest: string;
}

export function EnrollmentSection({
  plans,
  selectedPlanSlug,
  billingCycle,
  selectedGoal,
  onPlanChange,
  onBillingCycleChange,
  onGoalChange,
}: EnrollmentSectionProps) {
  // Left Panel: Full Enrollment Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [schedule, setSchedule] = useState<PreferredSchedule>("tarde");
  const [showOptional, setShowOptional] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [medicalNotes, setMedicalNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<EnrollmentReceipt | null>(null);

  // Right Panel Mode: summary | trial | contact
  const [rightTab, setRightTab] = useState<"summary" | "trial" | "contact">("summary");

  // Trial Booking Form State
  const [trialName, setTrialName] = useState("");
  const [trialEmail, setTrialEmail] = useState("");
  const [trialPhone, setTrialPhone] = useState("");
  const [trialDate, setTrialDate] = useState("");
  const [trialSlot, setTrialSlot] = useState<"07:00" | "09:00" | "12:00" | "17:00" | "19:00">("17:00");
  const [trialProgram, setTrialProgram] = useState("Fuerza & Hipertrofia");
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialError, setTrialError] = useState<string | null>(null);
  const [trialReceipt, setTrialReceipt] = useState<TrialReceipt | null>(null);

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactTopic, setContactTopic] = useState("Membresías y precios");
  const [contactMessage, setContactMessage] = useState("");
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Set default trial date to tomorrow on client mount (avoids SSR hydration mismatch)
  useEffect(() => {
    const tomorrow = new Date(Date.now() + 86_400_000);
    setTrialDate(tomorrow.toISOString().split("T")[0] ?? "");
  }, []);

  const activePlan =
    plans.find((p) => p.slug === selectedPlanSlug) ?? plans[1] ?? plans[0];

  const activePriceUsd = activePlan
    ? Math.round(
        (billingCycle === "annual"
          ? activePlan.annual_price_cents
          : activePlan.monthly_price_cents) / 100
      )
    : 69;

  async function handleEnrollmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          plan_slug: selectedPlanSlug,
          billing_cycle: billingCycle,
          fitness_goal: selectedGoal,
          preferred_schedule: schedule,
          date_of_birth: dateOfBirth || null,
          emergency_contact_name: emergencyName || null,
          emergency_contact_phone: emergencyPhone || null,
          medical_notes: medicalNotes || null,
          accepted_terms: acceptedTerms,
          website_url: honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(data.error || "No se pudo completar tu inscripción.");
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      setReceipt(data.enrollment);
    } catch {
      setFormError(
        "Error de conexión con el servidor. Verifica tu internet e intenta nuevamente."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrialSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTrialError(null);
    setTrialLoading(true);

    try {
      const res = await fetch("/api/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: trialName,
          email: trialEmail,
          phone: trialPhone,
          preferred_date: trialDate,
          preferred_slot: trialSlot,
          program_interest: trialProgram,
          website_url: "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setTrialError(data.error || "No se pudo agendar tu pase de prueba.");
        return;
      }
      setTrialReceipt(data.booking);
    } catch {
      setTrialError("Error de red al agendar tu pase.");
    } finally {
      setTrialLoading(false);
    }
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactError(null);
    setContactLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: contactName,
          email: contactEmail,
          topic: contactTopic,
          message: contactMessage,
          website_url: "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setContactError(data.error || "No pudimos enviar tu mensaje.");
        return;
      }
      setContactSuccess(true);
      setContactMessage("");
    } catch {
      setContactError("Error de red al enviar el mensaje.");
    } finally {
      setContactLoading(false);
    }
  }

  return (
    <section
      id="inscripcion"
      className="relative mx-auto w-full max-w-[1440px] px-4 pt-24 pb-20 sm:px-6 lg:px-10 lg:pt-32 lg:pb-28"
    >
      {/* Anchor alias #learn to mirror Planhat Frontier's #learn anchor convention */}
      <span id="learn" className="sr-only" aria-hidden="true" />

      {/* Signature Planhat #learn Left-Aligned Dark Index Folder Tab */}
      <div className="flex">
        <div className="inline-flex min-w-[280px] sm:min-w-[380px] items-center justify-between border border-b-0 border-[#272730] bg-[#1C1C23] px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9898A6]">
            04
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A900]">
            INSCRIPCIÓN EN LÍNEA
          </span>
        </div>
      </div>

      {/* Planhat #learn 50/50 Asymmetric Conversion Split */}
      <div className="grid grid-cols-1 border border-[#272730] bg-[#121216] lg:grid-cols-12">
        {/* LEFT 7 COLS: Primary Enrollment Form (Planhat underline-input system) */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:border-r lg:border-[#272730] lg:p-12">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#E5A900]">
              REGISTRO INMEDIATO · SIN COSTO DE MATRÍCULA
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[1.02] text-white sm:text-5xl">
              INICIA TU MEMBRESÍA HOY
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#B4B4C2]">
              Completa tus datos para reservar tu cupo. Recibirás tu código de registro al
              instante y podrás confirmar tu acceso directo por WhatsApp.
            </p>
          </div>

          {receipt ? (
            <div className="mt-8 border border-[#E5A900]/60 bg-[#18181F] p-6 sm:p-8">
              <div className="flex items-center gap-3 text-[#E5A900]">
                <CheckCircle2 className="h-7 w-7 shrink-0" />
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.18em]">
                    INSCRIPCIÓN CONFIRMADA
                  </p>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                    ¡BIENVENIDO, {receipt.full_name}!
                  </h3>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[#272730] py-5 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                    CÓDIGO DE REGISTRO
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#E5A900]">
                    {receipt.registration_code}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                    PLAN ELEGIDO
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    {receipt.plan_name}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                    TARIFA
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    ${receipt.price_usd} USD / mes
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={buildEnrollmentWhatsAppUrl({
                    fullName: receipt.full_name,
                    planName: receipt.plan_name,
                    billingCycle: receipt.billing_cycle,
                    registrationCode: receipt.registration_code,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 flex-1 items-center justify-center gap-2 bg-[#25D366] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0B0B0D] transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>CONFIRMAR POR WHATSAPP ↘</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setFullName("");
                    setEmail("");
                    setPhone("");
                    setAcceptedTerms(false);
                  }}
                  className="h-12 border border-[#3A3A47] px-5 font-mono text-xs uppercase tracking-[0.14em] text-[#D4D4DC] hover:border-white hover:text-white cursor-pointer"
                >
                  Nueva inscripción
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleEnrollmentSubmit} className="mt-8 space-y-6" noValidate>
              {/* Hidden Anti-Bot Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_url">Website</label>
                <input
                  id="website_url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Row 1: Full Name + Email */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enroll-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Nombre Completo *
                  </label>
                  <input
                    id="enroll-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Ej. Carlos Mendoza"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="underline-input mt-1"
                  />
                  {fieldErrors.full_name && (
                    <p className="mt-1.5 text-xs text-red-400">{fieldErrors.full_name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enroll-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Correo Electrónico *
                  </label>
                  <input
                    id="enroll-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="carlos@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="underline-input mt-1"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-red-400">{fieldErrors.email}</p>
                  )}
                </div>
              </div>

              {/* Row 2: Phone / WhatsApp + Plan */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enroll-phone"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    id="enroll-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+52 55 1234 5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="underline-input mt-1"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1.5 text-xs text-red-400">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enroll-plan"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Plan de Membresía *
                  </label>
                  <select
                    id="enroll-plan"
                    value={selectedPlanSlug}
                    onChange={(e) => onPlanChange(e.target.value)}
                    className="underline-input mt-1 cursor-pointer"
                  >
                    {plans.map((p) => {
                      const pUsd = Math.round(
                        (billingCycle === "annual"
                          ? p.annual_price_cents
                          : p.monthly_price_cents) / 100
                      );
                      return (
                        <option key={p.slug} value={p.slug}>
                          {p.name} — ${pUsd} USD/mes
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Row 3: Billing Cycle + Fitness Goal + Schedule */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="enroll-cycle"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Facturación *
                  </label>
                  <select
                    id="enroll-cycle"
                    value={billingCycle}
                    onChange={(e) =>
                      onBillingCycleChange(e.target.value as BillingCycle)
                    }
                    className="underline-input mt-1 cursor-pointer"
                  >
                    <option value="monthly">Mensual</option>
                    <option value="annual">Anual (-20%)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enroll-goal"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Objetivo Principal *
                  </label>
                  <select
                    id="enroll-goal"
                    value={selectedGoal}
                    onChange={(e) => onGoalChange(e.target.value as FitnessGoal)}
                    className="underline-input mt-1 cursor-pointer"
                  >
                    <option value="fuerza">Fuerza Máxima</option>
                    <option value="hipertrofia">Ganar Masa Muscular</option>
                    <option value="perdida_grasa">Definición / Pérdida de Grasa</option>
                    <option value="rendimiento">Rendimiento &amp; HIIT</option>
                    <option value="salud_general">Salud y Bienestar</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enroll-schedule"
                    className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                  >
                    Horario Preferido *
                  </label>
                  <select
                    id="enroll-schedule"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value as PreferredSchedule)}
                    className="underline-input mt-1 cursor-pointer"
                  >
                    <option value="manana">Mañana (6AM – 11AM)</option>
                    <option value="mediodia">Mediodía (11AM – 3PM)</option>
                    <option value="tarde">Tarde (3PM – 7PM)</option>
                    <option value="noche">Noche (7PM – 11PM)</option>
                    <option value="flexible">Horario Flexible</option>
                  </select>
                </div>
              </div>

              {/* Progressive Disclosure: Optional Health & Emergency Details */}
              <div className="border-t border-[#272730] pt-4">
                <button
                  type="button"
                  onClick={() => setShowOptional((v) => !v)}
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#9898A6] transition-colors hover:text-[#E5A900] cursor-pointer"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showOptional ? "rotate-180" : ""
                    }`}
                  />
                  <span>
                    {showOptional
                      ? "Ocultar datos médicos y contacto de emergencia"
                      : "Agregar datos médicos o contacto de emergencia (opcional)"}
                  </span>
                </button>

                {showOptional && (
                  <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enroll-dob"
                        className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                      >
                        Fecha de Nacimiento
                      </label>
                      <input
                        id="enroll-dob"
                        type="date"
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="underline-input mt-1"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enroll-em-name"
                        className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                      >
                        Contacto de Emergencia
                      </label>
                      <input
                        id="enroll-em-name"
                        type="text"
                        placeholder="Nombre del familiar o contacto"
                        value={emergencyName}
                        onChange={(e) => setEmergencyName(e.target.value)}
                        className="underline-input mt-1"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enroll-em-phone"
                        className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                      >
                        Teléfono de Emergencia
                      </label>
                      <input
                        id="enroll-em-phone"
                        type="tel"
                        placeholder="+52 55 0000 0000"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        className="underline-input mt-1"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enroll-medical"
                        className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B4B4C2]"
                      >
                        Lesiones o Notas Médicas
                      </label>
                      <input
                        id="enroll-medical"
                        type="text"
                        placeholder="Ej. Ninguna / molestia lumbar leve"
                        value={medicalNotes}
                        onChange={(e) => setMedicalNotes(e.target.value)}
                        className="underline-input mt-1"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Terms Checkbox */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#E5A900] cursor-pointer"
                  />
                  <span className="text-xs leading-relaxed text-[#B4B4C2]">
                    Acepto el reglamento interno de FITNESS CLUB y autorizo el tratamiento
                    confidencial de mis datos personales para gestionar mi inscripción.
                  </span>
                </label>
                {fieldErrors.accepted_terms && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {fieldErrors.accepted_terms}
                  </p>
                )}
              </div>

              {/* Full-Width Gold Submit Bar (Planhat #learn full-width CTA bar) */}
              <button
                type="submit"
                disabled={submitting}
                className="flex h-[56px] w-full items-center justify-between bg-[#E5A900] px-6 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0D] transition-colors hover:bg-[#F5BC1A] disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {submitting
                    ? "PROCESANDO INSCRIPCIÓN..."
                    : `COMPLETAR INSCRIPCIÓN — $${activePriceUsd} USD/MES`}
                </span>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
                )}
              </button>

              <p className="flex items-center gap-2 font-mono text-[11px] text-[#8A8A96]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#E5A900]" aria-hidden="true" />
                <span>
                  Conexión cifrada vía API segura con Row Level Security (RLS). Tus datos
                  nunca se comparten con terceros.
                </span>
              </p>
            </form>
          )}
        </div>

        {/* RIGHT 5 COLS: Editorial Visual + Tabbed Trial Pass & WhatsApp Concierge */}
        <div className="flex flex-col justify-between bg-[#0F0F13] lg:col-span-5">
          {/* Sub-Tabs Bar */}
          <div className="grid grid-cols-3 border-b border-[#272730] bg-[#16161C]">
            {[
              { key: "summary", label: "RESUMEN" },
              { key: "trial", label: "PASE GRATIS" },
              { key: "contact", label: "CONSULTA" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() =>
                  setRightTab(tab.key as "summary" | "trial" | "contact")
                }
                className={`py-4 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  rightTab === tab.key
                    ? "border-b-2 border-[#E5A900] bg-[#1C1C24] font-semibold text-[#E5A900]"
                    : "text-[#9898A6] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {rightTab === "summary" && (
            <div className="flex flex-1 flex-col justify-between">
              {/* Signature Planhat stepped-cutout editorial image */}
              <div className="relative h-60 w-full overflow-hidden border-b border-[#272730] stepped-cutout">
                <Image
                  src="/images/zone-functional.jpg"
                  alt="Arena funcional y de acondicionamiento de Fitness Club"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute top-4 right-4 bg-[#0B0B0D]/85 border border-[#E5A900]/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E5A900]">
                  INBODY 770 INCLUIDO
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9898A6]">
                    RESUMEN DE SELECCIÓN
                  </p>
                  <div className="mt-2 flex items-baseline justify-between border-b border-[#272730] pb-4">
                    <span className="font-display text-3xl font-extrabold uppercase text-white">
                      {activePlan?.name ?? "Pro Performance"}
                    </span>
                    <span className="font-display text-3xl font-extrabold text-[#E5A900]">
                      ${activePriceUsd}/mes
                    </span>
                  </div>
                </div>

                {/* WhatsApp Direct Concierge Box */}
                <div className="border border-[#25D366]/35 bg-[#121815] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#25D366]">
                    ATENCIÓN INMEDIATA POR WHATSAPP
                  </p>
                  <p className="mt-2 text-sm text-[#D4D4DC]">
                    ¿Prefieres inscribirte con ayuda de un asesor o resolver una duda
                    sobre horarios y pagos?
                  </p>
                  <a
                    href={buildGeneralWhatsAppUrl(
                      `Plan ${activePlan?.name ?? "Pro Performance"} (${
                        billingCycle === "annual" ? "Anual" : "Mensual"
                      })`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex h-11 w-full items-center justify-center gap-2 bg-[#25D366] px-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0B0B0D] transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>HABLAR POR WHATSAPP</span>
                  </a>
                </div>

                <div className="space-y-2.5 text-xs text-[#9898A6]">
                  <p className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#E5A900]" aria-hidden="true" />
                    <span>Av. Reforma 480, Piso 2 — Zona Fitness</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-[#E5A900]" aria-hidden="true" />
                    <span>Lun – Dom · 06:00 AM a 11:00 PM</span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {rightTab === "trial" && (
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E5A900]">
                  PRUÉBANOS SIN COMPROMISO
                </p>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-white">
                  PASE DE PRUEBA GRATUITO (1 DÍA)
                </h3>
                <p className="mt-2 text-sm text-[#B4B4C2]">
                  Agenda tu visita guiada y entrena gratis en nuestras instalaciones.
                </p>

                {trialReceipt ? (
                  <div className="mt-6 border border-[#E5A900]/60 bg-[#18181F] p-5">
                    <p className="font-mono text-xs uppercase text-[#E5A900]">
                      PASE RESERVADO · {trialReceipt.booking_code}
                    </p>
                    <p className="mt-2 text-sm text-white">
                      Te esperamos el <strong>{trialReceipt.preferred_date}</strong> a las{" "}
                      <strong>{trialReceipt.preferred_slot}</strong> para{" "}
                      <strong>{trialReceipt.program_interest}</strong>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTrialReceipt(null)}
                      className="mt-4 font-mono text-xs uppercase text-[#E5A900] underline cursor-pointer"
                    >
                      Agendar otro pase
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleTrialSubmit} className="mt-6 space-y-4">
                    {trialError && (
                      <p className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                        {trialError}
                      </p>
                    )}
                    <div>
                      <label htmlFor="trial-name" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Nombre Completo *
                      </label>
                      <input
                        id="trial-name"
                        type="text"
                        required
                        value={trialName}
                        onChange={(e) => setTrialName(e.target.value)}
                        placeholder="Tu nombre"
                        className="underline-input"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="trial-email" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                          Correo *
                        </label>
                        <input
                          id="trial-email"
                          type="email"
                          required
                          value={trialEmail}
                          onChange={(e) => setTrialEmail(e.target.value)}
                          placeholder="tu@correo.com"
                          className="underline-input"
                        />
                      </div>
                      <div>
                        <label htmlFor="trial-phone" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                          Teléfono *
                        </label>
                        <input
                          id="trial-phone"
                          type="tel"
                          required
                          value={trialPhone}
                          onChange={(e) => setTrialPhone(e.target.value)}
                          placeholder="+52 55 1234 5678"
                          className="underline-input"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="trial-date" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                          Fecha *
                        </label>
                        <input
                          id="trial-date"
                          type="date"
                          required
                          value={trialDate}
                          onChange={(e) => setTrialDate(e.target.value)}
                          className="underline-input"
                        />
                      </div>
                      <div>
                        <label htmlFor="trial-slot" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                          Hora *
                        </label>
                        <select
                          id="trial-slot"
                          value={trialSlot}
                          onChange={(e) =>
                            setTrialSlot(
                              e.target.value as "07:00" | "09:00" | "12:00" | "17:00" | "19:00"
                            )
                          }
                          className="underline-input cursor-pointer"
                        >
                          <option value="07:00">07:00 AM</option>
                          <option value="09:00">09:00 AM</option>
                          <option value="12:00">12:00 PM</option>
                          <option value="17:00">05:00 PM</option>
                          <option value="19:00">07:00 PM</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="trial-program" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Área de Interés *
                      </label>
                      <select
                        id="trial-program"
                        value={trialProgram}
                        onChange={(e) => setTrialProgram(e.target.value)}
                        className="underline-input cursor-pointer"
                      >
                        <option value="Fuerza & Hipertrofia">Fuerza &amp; Hipertrofia</option>
                        <option value="Arena Funcional & HIIT">Arena Funcional &amp; HIIT</option>
                        <option value="Coaching 1-a-1 & Recovery">Coaching 1-a-1 &amp; Recovery</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={trialLoading}
                      className="mt-2 flex h-12 w-full items-center justify-between bg-[#E5A900] px-5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] hover:bg-[#F5BC1A] disabled:opacity-60 cursor-pointer"
                    >
                      <span>{trialLoading ? "RESERVANDO..." : "RESERVAR PASE GRATIS"}</span>
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {rightTab === "contact" && (
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E5A900]">
                  SOPORTE Y CONVENIOS
                </p>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase text-white">
                  ENVÍANOS UN MENSAJE
                </h3>

                {contactSuccess ? (
                  <div className="mt-6 border border-[#E5A900]/60 bg-[#18181F] p-5">
                    <p className="font-mono text-xs uppercase text-[#E5A900]">
                      MENSAJE ENVIADO
                    </p>
                    <p className="mt-2 text-sm text-white">
                      Recibimos tu consulta. Un asesor te responderá a la brevedad.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSuccess(false)}
                      className="mt-4 font-mono text-xs uppercase text-[#E5A900] underline cursor-pointer"
                    >
                      Enviar otra consulta
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                    {contactError && (
                      <p className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                        {contactError}
                      </p>
                    )}
                    <div>
                      <label htmlFor="c-name" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Nombre *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Tu nombre"
                        className="underline-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Correo *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="tu@correo.com"
                        className="underline-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-topic" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Asunto *
                      </label>
                      <select
                        id="c-topic"
                        value={contactTopic}
                        onChange={(e) => setContactTopic(e.target.value)}
                        className="underline-input cursor-pointer"
                      >
                        <option value="Membresías y precios">Membresías y precios</option>
                        <option value="Planes corporativos">Planes corporativos</option>
                        <option value="Entrenamiento personal">Entrenamiento personal</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-msg" className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9898A6]">
                        Mensaje *
                      </label>
                      <textarea
                        id="c-msg"
                        rows={3}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Cuéntanos en qué podemos ayudarte..."
                        className="underline-input resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="flex h-12 w-full items-center justify-between bg-[#E5A900] px-5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#0B0B0D] hover:bg-[#F5BC1A] disabled:opacity-60 cursor-pointer"
                    >
                      <span>{contactLoading ? "ENVIANDO..." : "ENVIAR MENSAJE"}</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
