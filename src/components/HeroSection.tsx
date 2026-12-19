import React from "react";
import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function HeroSection() {
  return (
    <section
      id="inicio"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[60px]"
    >
      {/* Full-bleed dark editorial gym photography (Figma Hero Cover reference) */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-gym.jpg"
          alt="Atleta entrenando fuerza con barra en Fitness Club"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center] sm:object-center"
        />
        {/* Cinematic dark gradient vignette ensuring WCAG AA+ legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B0B0D]/80 via-[#0B0B0D]/62 to-[#0B0B0D]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(11,11,13,0.45)_0%,rgba(11,11,13,0.82)_100%)]"
        />
      </div>

      {/* Top Spacer */}
      <div className="relative z-10 h-6 sm:h-10" />

      {/* Centered Figma-inspired Hero Headline, Subtitle & Dual Rectangular CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 py-14 text-center sm:px-8">
        <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.98] tracking-[0.03em] text-white sm:text-6xl md:text-7xl lg:text-[82px]">
          SUPERA TUS LÍMITES
          <br />Y LLEVA TU CUERPO AL
          <br />
          <span className="text-[#E5A900]">SIGUIENTE NIVEL</span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D4D4DC] sm:text-lg">
          Entrenamiento de fuerza de alto rendimiento, equipamiento biomecánico de
          competición y coaching personalizado. Inscríbete hoy en línea y comienza tu
          transformación con evaluación física incluida.
        </p>

        {/* Exact Figma Dual Rectangular Button Pair (sharp architectural corners) */}
        <div className="mt-10 flex w-full max-w-xl flex-col items-stretch justify-center gap-4 sm:flex-row">
          <a
            href="#programas"
            className="inline-flex h-[58px] flex-1 items-center justify-center border-[1.5px] border-white bg-black/35 px-8 font-display text-lg font-bold uppercase tracking-[0.14em] text-white backdrop-blur-xs transition-all duration-200 hover:bg-white hover:text-[#0B0B0D]"
          >
            CONOCER MÁS
          </a>
          <a
            href="#inscripcion"
            className="inline-flex h-[58px] flex-1 items-center justify-center border-[1.5px] border-[#E5A900] bg-[#E5A900] px-8 font-display text-lg font-extrabold uppercase tracking-[0.14em] text-[#0B0B0D] transition-all duration-200 hover:border-[#F5BC1A] hover:bg-[#F5BC1A]"
          >
            INSCRÍBETE AHORA
          </a>
        </div>
      </div>

      {/* Bottom Bar — Bottom-left slider/arrows REMOVED per user instruction; Bottom-right SOCIAL bar positioned cleanly above floating WhatsApp button */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-end px-6 pb-24 sm:px-10 sm:pb-24">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-[#D4D4DC]">
            SOCIAL
          </span>
          <span
            aria-hidden="true"
            className="h-[2px] w-10 sm:w-14 bg-[#E5A900]"
          />
          <div className="flex items-center gap-4">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Fitness Club"
              className="text-white/90 transition-colors hover:text-[#E5A900]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook de Fitness Club"
              className="text-white/90 transition-colors hover:text-[#E5A900]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href={buildGeneralWhatsAppUrl("consulta desde portada")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp de Fitness Club"
              className="text-white/90 transition-colors hover:text-[#25D366]"
            >
              <MessageCircle className="h-5 w-5" />
            </a>
            <a
              href="#inscripcion"
              aria-label="Contacto por correo"
              className="text-white/90 transition-colors hover:text-[#E5A900]"
            >
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
