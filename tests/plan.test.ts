import { describe, expect, it } from "vitest";
import rulesData from "../data/rules.json";
import { ACTION_PRIORITY_ORDER } from "../lib/constants";
import { generateDroughtPlan } from "../lib/plan";
import type { RulesConfig } from "../lib/types";

const rules = rulesData as RulesConfig;

describe("drought plan generation", () => {
  it("generates immediate actions and low-water crops for high risk", () => {
    const plan = generateDroughtPlan("high", rules);

    expect(plan.riskLevel).toBe("high");
    expect(plan.actions.length).toBeGreaterThan(0);
    expect(plan.actions[0].priority).toBe("immediate");

    const recommendedIds = plan.recommendedCrops.map((c) => c.cropId);
    expect(recommendedIds).toContain("pearl_millet");
    expect(recommendedIds).toContain("chickpea");
    expect(recommendedIds).not.toContain("rice");

    const avoidIds = plan.cropsToAvoid.map((c) => c.cropId);
    expect(avoidIds).toContain("rice");
    expect(avoidIds).toContain("cotton");
    expect(avoidIds).toContain("wheat");
  });

  it("includes medium-water crops and excludes rice/wheat for medium risk", () => {
    const plan = generateDroughtPlan("medium", rules);

    const recommendedIds = plan.recommendedCrops.map((c) => c.cropId);
    expect(recommendedIds).toContain("mustard");
    expect(recommendedIds).toContain("groundnut");
    expect(recommendedIds).not.toContain("rice");

    const avoidIds = plan.cropsToAvoid.map((c) => c.cropId);
    expect(avoidIds).toContain("wheat");
    expect(avoidIds).toContain("rice");
  });

  it("recommends all crops with empty cropsToAvoid for low risk", () => {
    const plan = generateDroughtPlan("low", rules);

    expect(plan.cropsToAvoid).toHaveLength(0);
    expect(plan.recommendedCrops).toHaveLength(rules.crops.length);

    const actionIds = plan.actions.map((a) => a.id);
    expect(actionIds).not.toContain("act-emergency-tankers");
  });

  it("sorts actions by priority and recommended crops by waterMmPerSeason ascending", () => {
    const plan = generateDroughtPlan("high", rules);

    for (let i = 1; i < plan.actions.length; i++) {
      const prevOrder = ACTION_PRIORITY_ORDER[plan.actions[i - 1].priority];
      const currOrder = ACTION_PRIORITY_ORDER[plan.actions[i].priority];
      expect(currOrder).toBeGreaterThanOrEqual(prevOrder);
    }

    for (let i = 1; i < plan.recommendedCrops.length; i++) {
      expect(plan.recommendedCrops[i].waterMmPerSeason).toBeGreaterThanOrEqual(
        plan.recommendedCrops[i - 1].waterMmPerSeason
      );
    }
  });
});
