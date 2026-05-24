"use client";

import { useSimulation } from "@/context/SimulationContext";
import { useRouter } from "next/navigation";

type PlanTier = "Free" | "Pro" | "Enterprise";

// ────────────────────────────────────────────────────────────────────────
// Feature → Minimum Plan Mapping
// ────────────────────────────────────────────────────────────────────────
const FEATURE_PLAN_MAP: Record<string, PlanTier> = {
  // AI Diagnostics (Gemini)
  "ai_diagnostics":   "Pro",

  // Integrations
  "slack":            "Pro",
  "github":           "Enterprise",
  "jira":             "Enterprise",

  // Alert Policies
  "alert_policies":   "Pro",
};

const PLAN_RANK: Record<PlanTier, number> = {
  Free: 0,
  Pro: 1,
  Enterprise: 2,
};

/**
 * Returns the minimum plan required for a feature.
 */
export function getMinPlan(feature: string): PlanTier {
  return FEATURE_PLAN_MAP[feature] || "Free";
}

/**
 * Checks if the current billing plan has access to a specific feature.
 */
export function hasPlanAccess(currentPlan: PlanTier, feature: string): boolean {
  const minPlan = getMinPlan(feature);
  return PLAN_RANK[currentPlan] >= PLAN_RANK[minPlan];
}

/**
 * React hook that exposes plan-gating utilities.
 * - `canAccess(feature)` — returns true/false  
 * - `gateOrRedirect(feature)` — checks access, redirects to billing if denied, returns false
 * - `billingPlan` — current plan tier
 */
export function usePlanGate() {
  const { billingPlan } = useSimulation();
  const router = useRouter();

  const canAccess = (feature: string): boolean => {
    return hasPlanAccess(billingPlan, feature);
  };

  const gateOrRedirect = (feature: string): boolean => {
    if (canAccess(feature)) return true;

    const minPlan = getMinPlan(feature);
    // Redirect to settings billing tab
    router.push(`/settings?tab=billing&upgrade=${minPlan}`);
    return false;
  };

  return { canAccess, gateOrRedirect, billingPlan };
}
