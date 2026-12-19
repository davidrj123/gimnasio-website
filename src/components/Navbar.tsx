"use client";

import React, { useState, useEffect } from "react";
import { ArrowDownRight, Menu, X, MessageCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

const NAV_ITEMS = [
  { label: "INICIO", href: "#inicio" },
  { label: "METODOLOGÍA", href: "#metodologia" },
  { label: "PROGRAMAS", href: "#programas" },
  { label: "PLANES", href: "#planes" },
  { label: "INSCRIPCIÓN", href: "#inscripcion" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("#inicio");

  useEffect(() => {
    const onScroll = () => {
      const sections = ["inscripcion", "planes", "programas", "metodologia", "inicio"];
      const scrollPos = window.scrollY + 140;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveHash(`#${id}`);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#272730] bg-[#0B0B0D]/90 backdrop-blur-md">
      {/* Planhat Frontier Asymmetric Split Bar: ~76% obsidian nav | ~24% solid gold CTA */}
      <div className="flex h-[60px] w-full items-stretch">
        {/* Left Navigation Segment */}
        <div className="flex flex-1 items-center justify-between px-4 sm:px-6 lg:px-10">
          <a
            href="#inicio"
            aria-label="FITNESS CLUB Inicio"
            className="focus-visible:outline-[#E5A900]"
          >
            <BrandLogo />
          </a>

          {/* Desktop Mono Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeHash === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`font-mono text-xs tracking-[0.16em] uppercase transition-colors duration-200 ${
                    isActive
                      ? "text-[#E5A900] font-semibold"
                      : "text-[#D4D4DC] hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Desktop WhatsApp Quick Link + Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <a
              href={buildGeneralWhatsAppUrl("asesoría de inscripción")}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 border border-[#272730] bg-[#121216] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#D4D4DC] transition-colors hover:border-[#25D366] hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center border border-[#272730] bg-[#121216] text-white transition-colors hover:border-[#E5A900] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Right Solid Gold CTA Block (Planhat Frontier 25% CTA block in Gym Gold) */}
        <a
          href="#inscripcion"
          className="flex w-[148px] sm:w-[210px] lg:w-[270px] shrink-0 items-center justify-between bg-[#E5A900] px-4 sm:px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0D] transition-colors duration-200 hover:bg-[#F5BC1A]"
        >
          <span>INSCRÍBETE</span>
          <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[#272730] bg-[#0B0B0D] px-5 py-6"
        >
          <nav aria-label="Menú móvil" className="flex flex-col divide-y divide-[#1E1E26]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between py-4 font-mono text-sm uppercase tracking-[0.16em] ${
                  activeHash === item.href ? "text-[#E5A900] font-semibold" : "text-white"
                }`}
              >
                <span>{item.label}</span>
                <ArrowDownRight className="h-4 w-4 text-[#E5A900]" aria-hidden="true" />
              </a>
            ))}
          </nav>

          <div className="mt-5 grid grid-cols-1 gap-3">
            <a
              href={buildGeneralWhatsAppUrl("inscripción desde móvil")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex h-12 items-center justify-center gap-2 border border-[#25D366]/50 bg-[#121216] font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              <span>Contactar por WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
