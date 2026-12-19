import React from "react";
import Link from "next/link";
import { MessageCircle, Lock } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

export function FooterAndWhatsApp() {
  return (
    <>
      {/* Planhat Frontier-inspired Stepped Architectural Footer */}
      <footer className="relative border-t border-[#272730] bg-[#0B0B0D]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
          {/* Oversized Display Wordmark Bar (Planhat FRONTIER footer motif in Gym Gold) */}
          <div className="border border-[#272730] bg-[#14141A] p-6 sm:p-10">
            <p className="font-display text-6xl font-extrabold uppercase leading-none tracking-[0.06em] text-[#E5A900] sm:text-8xl lg:text-[116px]">
              FITNESS CLUB
            </p>
          </div>
          <div className="flex flex-col justify-between gap-4 border-x border-b border-[#272730] bg-[#1C1C23] px-6 py-4 sm:flex-row sm:items-center">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4D4DC]">
              FUERZA · ACONDICIONAMIENTO · RECUPERACIÓN
            </span>
            <div className="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.14em] text-[#9898A6]">
              <a href="#inicio" className="hover:text-[#E5A900]">
                INICIO
              </a>
              <a href="#programas" className="hover:text-[#E5A900]">
                PROGRAMAS
              </a>
              <a href="#planes" className="hover:text-[#E5A900]">
                PLANES
              </a>
              <a href="#inscripcion" className="hover:text-[#E5A900]">
                INSCRIPCIÓN
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-[#D4D4DC] hover:text-[#E5A900]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ADMIN</span>
              </Link>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#7D7D8C] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} FITNESS CLUB. Todos los derechos reservados.</p>
            <p className="font-mono text-[11px]">
              API Segura · Supabase RLS · Cero llaves expuestas en cliente
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Accessible WhatsApp Contact Button */}
      <a
        href={buildGeneralWhatsAppUrl("quiero inscribirme en Fitness Club")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar a Fitness Club por WhatsApp"
        className="group fixed bottom-5 right-5 z-50 flex h-14 items-center gap-3 border border-[#25D366] bg-[#0B0B0D]/95 px-4 text-white shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all duration-200 hover:bg-[#25D366] hover:text-[#0B0B0D] sm:bottom-7 sm:right-7"
      >
        <span className="flex h-8 w-8 items-center justify-center bg-[#25D366] text-[#0B0B0D] transition-colors group-hover:bg-[#0B0B0D] group-hover:text-[#25D366]">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline font-mono text-xs font-semibold uppercase tracking-[0.14em]">
          WhatsApp
        </span>
      </a>
    </>
  );
}
