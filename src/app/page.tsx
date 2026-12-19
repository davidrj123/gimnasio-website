import React from "react";
import { getActivePlans } from "@/lib/server/database";
import { GymLandingClient } from "@/components/GymLandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const plans = await getActivePlans();
  return <GymLandingClient initialPlans={plans} />;
}
