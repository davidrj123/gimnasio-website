"use client";

import React from "react";
import { Check, ArrowDownRight } from "lucide-react";
import type { BillingCycle, MembershipPlan } from "@/lib/types";

interface MembershipPlansSectionProps {
  plans: MembershipPlan[];
  billingCycle: BillingCycle;
  selectedPlanSlug: string;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (slug: string) => void;
}

export function MembershipPlansSection({
  plans,
  billingCycle,
  selectedPlanSlug,
  onBillingCycleChange,
  onSelectPlan,
}: MembershipPlansSectionProps) {
  return (
    <section
      id="planes"
      className="relative mx-auto w-full max-w-[1440px] px-4 pt-24 sm:px-6 lg:px-10 lg:pt-32"
    >
      {/* Top Row: Index Folder Tab + Monthly/Annual Billing Switch */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="inline-flex min-w-[260px] sm:min-w-[340px] items-center justify-between border border-b-0 border-[#272730] bg-[#1C1C23] px-6 py-4">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9898A6]">
            03
          </span>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E5A900]">
            MEMBRESÍAS Y PLANES
          </span>
        </div>

        {/* Billing Cycle Toggle */}
        <div
          role="group"
          aria-label="Ciclo de facturación"
          className="inline-flex self-start border border-[#272730] bg-[#121216] p-1 sm:mb-3"
        >
          <button
            type="button"
            onClick={() => onBillingCycleChange("monthly")}
            className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              billingCycle === "monthly"
                ? "bg-[#E5A900] font-semibold text-[#0B0B0D]"
                : "text-[#B4B4C2] hover:text-white"
            }`}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => onBillingCycleChange("annual")}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
              billingCycle === "annual"
                ? "bg-[#E5A900] font-semibold text-[#0B0B0D]"
                : "text-[#B4B4C2] hover:text-white"
            }`}
          >
            <span>Anual</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] ${
                billingCycle === "annual"
                  ? "bg-[#0B0B0D] text-[#E5A900]"
                  : "bg-[#E5A900]/15 text-[#E5A900]"
              }`}
            >
              -20%
            </span>
          </button>
        </div>
      </div>

      {/* 3-Column Planhat 1px Hairline Grid */}
      <div className="grid grid-cols-1 gap-[1px] bg-[#272730] border border-[#272730] lg:grid-cols-3">
        {plans.map((plan) => {
          const priceUsd = Math.round(
            (billingCycle === "annual"
              ? plan.annual_price_cents
              : plan.monthly_price_cents) / 100
          );
          const isSelected = selectedPlanSlug === plan.slug;

          return (
            <div
              key={plan.slug}
              className={`relative flex flex-col justify-between p-7 sm:p-9 transition-colors ${
                plan.is_featured ? "bg-[#16161D]" : "bg-[#121216]"
              }`}
            >
              {/* Top Gold Highlight Bar for Featured Plan */}
              {plan.is_featured && (
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-[3px] bg-[#E5A900]"
                />
              )}

              <div>
                <div className="flex items-center justify-between gap-2 min-h-[26px]">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9898A6]">
                    PLAN 0{plan.sort_order}
                  </span>
                  {plan.badge && (
                    <span className="bg-[#E5A900] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B0B0D]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-wide text-white">
                  {plan.name}
                </h3>
                <p className="mt-2 min-h-[44px] text-sm leading-relaxed text-[#B4B4C2]">
                  {plan.tagline}
                </p>

                <div className="mt-7 flex items-baseline gap-2 border-y border-[#272730] py-6">
                  <span className="font-display text-5xl font-extrabold text-white sm:text-6xl">
                    ${priceUsd}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#E5A900]">
                      {plan.currency} / MES
                    </span>
                    <span className="text-xs text-[#8A8A96]">
                      {billingCycle === "annual"
                        ? "Facturación anual (ahorro 20%)"
                        : "Sin permanencia forzosa"}
                    </span>
                  </div>
                </div>

                <ul className="mt-7 space-y-3.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-[#D4D4DC]">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A900]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-9">
                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.slug)}
                  className={`flex h-[52px] w-full items-center justify-between px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                    plan.is_featured || isSelected
                      ? "bg-[#E5A900] text-[#0B0B0D] hover:bg-[#F5BC1A]"
                      : "border border-[#3A3A47] bg-transparent text-white hover:border-[#E5A900] hover:text-[#E5A900]"
                  }`}
                >
                  <span>
                    {isSelected ? "PLAN SELECCIONADO" : `ELEGIR ${plan.name}`}
                  </span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
