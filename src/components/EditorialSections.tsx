"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { FitnessGoal } from "@/lib/types";

interface EditorialSectionsProps {
  onSelectGoal: (goal: FitnessGoal) => void;
}

const KPI_METRICS = [
  { value: "2,400 m²", label: "SUPERFICIE DE ENTRENAMIENTO" },
  { value: "06:00–23:00", label: "HORARIO CONTINUO 365 DÍAS" },
  { value: "18+ COACHES", label: "ESPECIALISTAS CERTIFICADOS" },
  { value: "98%", label: "RETENCIÓN DE MIEMBROS" },
];

const EQUIPMENT_PARTNERS = [
  "ELEIKO",
  "ROGUE FITNESS",
  "CONCEPT2",
  "TECHNOGYM",
  "INBODY 770",
  "HAMMER STRENGTH",
  "ASSAULT FITNESS",
  "THERABODY",
  "WATSON GYM",
  "HYPERICE",
];

const PROGRAMS: {
  id: string;
  title: string;
  category: string;
  schedule: string;
  coach: string;
  description: string;
  image: string;
  goal: FitnessGoal;
}[] = [
  {
    id: "fuerza",
    title: "Fuerza & Hipertrofia",
    category: "ZONA 01 · POWER & MUSCLE",
    schedule: "Acceso continuo · Bloques guiados 7AM / 6PM",
    coach: "Coach Marcos Vera",
    description:
      "Racks calibrados, barras olímpicas y máquinas de palanca biomecánica para progresión medible cada semana.",
    image: "/images/zone-strength.jpg",
    goal: "hipertrofia",
  },
  {
    id: "funcional",
    title: "Arena Funcional & HIIT",
    category: "ZONA 02 · METCON & SPEED",
    schedule: "Clases cada hora · 45 min de alta intensidad",
    coach: "Coach Sofía Méndez",
    description:
      "Pista de turf de 35m, trineos de empuje, kettlebells de competición y acondicionamiento metabólico por intervalos.",
    image: "/images/zone-functional.jpg",
    goal: "rendimiento",
  },
  {
    id: "coaching",
    title: "Coaching 1-a-1 & Recovery",
    category: "ZONA 03 · PERSONALIZADO",
    schedule: "Sesiones agendadas · Evaluación InBody incluida",
    coach: "Coach Daniel Rojas",
    description:
      "Programación individual, análisis corporal, nutrición deportiva y protocolos de movilidad y recuperación.",
    image: "/images/zone-coaching.jpg",
    goal: "salud_general",
  },
];

export function EditorialSections({ onSelectGoal }: EditorialSectionsProps) {
  return (
    <>
      {/* =====================================================================
          SECTION 2: Planhat #gallery — Staggered Gold Highlight Quote Strip + 1px KPI Grid
          ===================================================================== */}
      <section
        id="metodologia"
        className="relative mx-auto w-full max-w-[1440px] px-4 pt-20 sm:px-6 lg:px-10 lg:pt-28"
      >
        {/* Staggered Full-Width Gold Highlight Quote (Planhat pull-quote motif in Gym Gold) */}
        <div className="max-w-4xl">
          <div className="inline-block bg-[#E5A900] px-5 py-3 sm:px-7 sm:py-4">
            <p className="font-display text-3xl font-extrabold uppercase leading-[1.05] tracking-[0.02em] text-[#0B0B0D] sm:text-5xl">
              &ldquo;LA DISCIPLINA SE CONSTRUYE EN UN ENTORNO DISEÑADO PARA EL ALTO RENDIMIENTO.&rdquo;
            </p>
          </div>
          <div className="inline-flex flex-wrap items-center gap-3 bg-[#18181F] border border-[#272730] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#D4D4DC]">
            <span className="text-[#E5A900] font-semibold">MARCOS VERA</span>
            <span className="text-[#5C5C6B]">/</span>
            <span>DIRECTOR DE RENDIMIENTO · FITNESS CLUB</span>
          </div>
        </div>

        {/* Razor-sharp 1px Hairline KPI Grid (Planhat gap: 1px technique) */}
        <div className="mt-12 grid grid-cols-2 gap-[1px] bg-[#272730] border border-[#272730] lg:grid-cols-4">
          {KPI_METRICS.map((item) => (
            <div
              key={item.label}
              className="bg-[#121216] p-6 sm:p-8 flex flex-col justify-between min-h-[140px]"
            >
              <span className="font-display text-4xl font-extrabold tracking-wide text-[#E5A900] sm:text-5xl">
                {item.value}
              </span>
              <span className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9898A6]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: Planhat #about — Index Folder Tab + 50/50 Editorial Split
          ===================================================================== */}
      <section
        id="nosotros"
        className="relative mx-auto w-full max-w-[1440px] px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
      >
        {/* Signature Planhat Left-Aligned Index Folder Tab */}
        <div className="flex">
          <div className="inline-flex min-w-[260px] sm:min-w-[340px] items-center justify-between border border-b-0 border-[#272730] bg-[#1C1C23] px-6 py-4">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9898A6]">
              01
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A900]">
              FILOSOFÍA DEL CLUB
            </span>
          </div>
        </div>

        {/* Flush 50/50 Split Container */}
        <div className="grid grid-cols-1 border border-[#272730] bg-[#121216] lg:grid-cols-2">
          {/* Left 50%: Full-bleed Coaching Photo with stepped corner cutout */}
          <div className="relative min-h-[340px] sm:min-h-[460px] lg:min-h-[580px] overflow-hidden border-b border-[#272730] lg:border-b-0 lg:border-r stepped-cutout">
            <Image
              src="/images/zone-coaching.jpg"
              alt="Coaching personalizado y evaluación física en Fitness Club"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/60 via-transparent to-transparent"
            />
          </div>

          {/* Right 50%: Editorial Manifesto pinned top & bottom */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:p-14">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#E5A900]">
                BIENVENIDO A FITNESS CLUB
              </span>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.02] text-white sm:text-5xl">
                ENTRENAMIENTO SERIO. RESULTADOS MEDIBLES.
              </h2>
            </div>

            <div className="mt-10 space-y-5 text-base leading-relaxed text-[#D4D4DC]">
              <p>
                Eliminamos las filas eternas y el equipamiento genérico. Cada zona de
                FITNESS CLUB está calibrada para que aproveches cada minuto de tu sesión,
                ya sea que busques hipertrofia, fuerza máxima o acondicionamiento atlético.
              </p>
              <p>
                Desde el primer día recibirás una evaluación corporal InBody 770 y una
                hoja de ruta diseñada por nuestros entrenadores certificados.
              </p>
              <div className="pt-4 flex flex-wrap gap-4">
                <a
                  href="#inscripcion"
                  className="inline-flex items-center gap-3 bg-[#E5A900] px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] transition-colors hover:bg-[#F5BC1A]"
                >
                  <span>RESERVAR PASE DE PRUEBA</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#planes"
                  className="inline-flex items-center gap-3 border border-[#3A3A47] px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#E5A900] hover:text-[#E5A900]"
                >
                  <span>VER MEMBRESÍAS</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Planhat 5-Column Monochrome Equipment / Partners Matrix */}
        <div className="mt-px grid grid-cols-2 gap-[1px] bg-[#272730] border-x border-b border-[#272730] sm:grid-cols-5">
          {EQUIPMENT_PARTNERS.map((brand) => (
            <div
              key={brand}
              className="flex h-20 items-center justify-center bg-[#0F0F13] px-4 text-center"
            >
              <span className="font-mono text-xs font-medium tracking-[0.2em] text-[#7D7D8C] transition-colors hover:text-[#E5A900]">
                {brand}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: Planhat #watch — Alternating 50/50 Highlight + 3-Col 1px Hairline Grid
          ===================================================================== */}
      <section
        id="programas"
        className="relative mx-auto w-full max-w-[1440px] px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
      >
        {/* Index Folder Tab */}
        <div className="flex">
          <div className="inline-flex min-w-[260px] sm:min-w-[340px] items-center justify-between border border-b-0 border-[#272730] bg-[#1C1C23] px-6 py-4">
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9898A6]">
              02
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A900]">
              PROGRAMAS Y ZONAS
            </span>
          </div>
        </div>

        {/* Pattern A: 50/50 Highlight Block */}
        <div className="grid grid-cols-1 border border-[#272730] bg-[#121216] lg:grid-cols-2">
          <div className="relative min-h-[320px] sm:min-h-[420px] overflow-hidden border-b border-[#272730] lg:border-b-0 lg:border-r">
            <Image
              src="/images/zone-strength.jpg"
              alt="Laboratorio de Fuerza e Hipertrofia en Fitness Club"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-7 sm:p-10 lg:p-14">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5A900]">
                  PROGRAMA DESTACADO · 2026
                </span>
                <h3 className="mt-2 font-display text-4xl font-extrabold uppercase leading-[1.02] text-white sm:text-5xl">
                  LABORATORIO DE FUERZA &amp; HIPERTROFIA
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectGoal("fuerza")}
                aria-label="Inscribirse en Laboratorio de Fuerza"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#3A3A47] text-[#E5A900] transition-colors hover:border-[#E5A900] hover:bg-[#E5A900] hover:text-[#0B0B0D] cursor-pointer"
              >
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-6 text-base leading-relaxed text-[#D4D4DC]">
              Diseñado para maximizar tu fuerza relativa y masa muscular magra. Incluye
              racks de competición, plataformas de levantamiento olímpico, seguimiento de
              cargas progresivas y corrección técnica constante.
            </p>

            {/* Planhat Speaker/Coach Metadata Grid */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#272730] pt-6">
              <div>
                <p className="text-sm font-semibold text-white">Marcos Vera</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9898A6]">
                  HEAD STRENGTH COACH
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">InBody + Rutina</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9898A6]">
                  INCLUIDO EN TU MEMBRESÍA
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pattern B: 3-Column 1px Hairline Gallery Grid (Planhat gap: 1px border technique) */}
        <div className="mt-px grid grid-cols-1 gap-[1px] bg-[#272730] border-x border-b border-[#272730] md:grid-cols-3">
          {PROGRAMS.map((program) => (
            <article
              key={program.id}
              className="group flex flex-col justify-between bg-[#121216] p-6 transition-colors duration-200 hover:bg-[#17171D]"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#272730] bg-[#0B0B0D]">
                  <Image
                    src={program.image}
                    alt={program.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#E5A900]">
                      {program.category}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">
                      {program.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectGoal(program.goal)}
                    aria-label={`Elegir programa ${program.title}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#272730] text-[#D4D4DC] transition-colors group-hover:border-[#E5A900] group-hover:text-[#E5A900] cursor-pointer"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#B4B4C2]">
                  {program.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#272730] pt-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white">
                    {program.coach}
                  </p>
                  <p className="text-xs text-[#8A8A96]">{program.schedule}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectGoal(program.goal)}
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5A900] hover:underline cursor-pointer"
                >
                  ELEGIR ↘
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
