"use client";

import React, { useState } from "react";
import type { BillingCycle, FitnessGoal, MembershipPlan } from "@/lib/types";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { EditorialSections } from "./EditorialSections";
import { MembershipPlansSection } from "./MembershipPlansSection";
import { EnrollmentSection } from "./EnrollmentSection";
import { FooterAndWhatsApp } from "./FooterAndWhatsApp";

interface GymLandingClientProps {
  initialPlans: MembershipPlan[];
}

export function GymLandingClient({ initialPlans }: GymLandingClientProps) {
  const defaultPlan =
    initialPlans.find((p) => p.is_featured)?.slug ??
    initialPlans[0]?.slug ??
    "pro-performance";

  const [selectedPlanSlug, setSelectedPlanSlug] = useState<string>(defaultPlan);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedGoal, setSelectedGoal] = useState<FitnessGoal>("hipertrofia");

  function scrollToEnrollment() {
    const el = document.getElementById("inscripcion");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectPlan(slug: string) {
    setSelectedPlanSlug(slug);
    scrollToEnrollment();
  }

  function handleSelectGoal(goal: FitnessGoal) {
    setSelectedGoal(goal);
    scrollToEnrollment();
  }

  return (
    <div className="relative min-h-screen architectural-grid-bg">
      {/* Subtle Fixed Topographic / Architectural Contour Accent Layer (Planhat motif in Gym Gold) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-100 220 C 260 120, 480 420, 920 260 C 1220 150, 1420 340, 1750 200"
          fill="none"
          stroke="#E5A900"
          strokeWidth="1.2"
        />
        <path
          d="M-100 540 C 310 430, 560 720, 1020 560 C 1300 460, 1520 620, 1850 480"
          fill="none"
          stroke="#E5A900"
          strokeWidth="1.2"
        />
        <path
          d="M-100 840 C 240 760, 620 960, 1100 810 C 1380 720, 1580 880, 1880 770"
          fill="none"
          stroke="#00B4D8"
          strokeWidth="1"
        />
      </svg>

      <Navbar />

      <main className="relative z-10">
        <HeroSection />
        <EditorialSections onSelectGoal={handleSelectGoal} />
        <MembershipPlansSection
          plans={initialPlans}
          billingCycle={billingCycle}
          selectedPlanSlug={selectedPlanSlug}
          onBillingCycleChange={setBillingCycle}
          onSelectPlan={handleSelectPlan}
        />
        <EnrollmentSection
          plans={initialPlans}
          selectedPlanSlug={selectedPlanSlug}
          billingCycle={billingCycle}
          selectedGoal={selectedGoal}
          onPlanChange={setSelectedPlanSlug}
          onBillingCycleChange={setBillingCycle}
          onGoalChange={setSelectedGoal}
        />
      </main>

      <FooterAndWhatsApp />
    </div>
  );
}
