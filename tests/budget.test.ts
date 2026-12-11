import { describe, expect, it } from "vitest";
import demoVillage from "../data/demo-village.json";
import rulesData from "../data/rules.json";
import {
  calculateAgriculturalDemandLiters,
  calculateWaterBudget,
} from "../lib/budget";
import type { RulesConfig, VillageProfile } from "../lib/types";
import { validateCropPlot } from "../lib/validation";

const rules = rulesData as RulesConfig;
const baseVillage = demoVillage as VillageProfile;

describe("budget calculations", () => {
  it("computes supply and demand breakdown for the demo village", () => {
    const budget = calculateWaterBudget(baseVillage, rules);

    expect(budget.totalSupplyLiters).toBeGreaterThan(0);
    // East Ward Open Well is non-functional, so only 3 sources contribute
    const expectedSupply =
      18000000 +
      25000 * 120 +
      (11500000 + 18000 * 120) +
      (350000 + 45000 * 120);
    expect(budget.totalSupplyLiters).toBe(expectedSupply);

    expect(budget.domesticDemandLiters).toBe(1850 * 55 * 120);
    expect(budget.livestockDemandLiters).toBe(
      (220 * 45 + 140 * 55 + 480 * 8) * 120
    );
    expect(budget.totalDemandLiters).toBe(
      budget.domesticDemandLiters +
        budget.livestockDemandLiters +
        budget.agriculturalDemandLiters
    );
    expect(budget.balanceLiters).toBe(
      budget.totalSupplyLiters - budget.totalDemandLiters
    );
  });

  it("handles empty sources and zero supply edge case", () => {
    const emptyVillage: VillageProfile = {
      ...baseVillage,
      sources: [],
    };
    const budget = calculateWaterBudget(emptyVillage, rules);

    expect(budget.totalSupplyLiters).toBe(0);
    expect(budget.supplyToDemandRatio).toBe(0);
    expect(budget.daysOfSupply).toBe(0);
    expect(budget.perCapitaDailyLiters).toBe(0);
    expect(budget.balanceLiters).toBe(-budget.totalDemandLiters);
  });

  it("assigns zero water demand to rainfed crops", () => {
    const demand = calculateAgriculturalDemandLiters(
      [
        {
          id: "rainfed-1",
          cropId: "pearl_millet",
          areaHectares: 25,
          irrigationMethod: "rainfed",
        },
      ],
      120,
      rules
    );

    expect(demand).toBe(0);
  });

  it("scales crop demand by min(1, H / seasonLengthDays)", () => {
    // Wheat has waterMmPerSeason=500, seasonLengthDays=135, flood=1.0
    const shortHorizonDemand = calculateAgriculturalDemandLiters(
      [
        {
          id: "wheat-short",
          cropId: "wheat",
          areaHectares: 1,
          irrigationMethod: "flood",
        },
      ],
      67.5,
      rules
    );
    expect(shortHorizonDemand).toBeCloseTo(1 * 500 * 10000 * 1.0 * 0.5, 5);

    const longHorizonDemand = calculateAgriculturalDemandLiters(
      [
        {
          id: "wheat-long",
          cropId: "wheat",
          areaHectares: 1,
          irrigationMethod: "flood",
        },
      ],
      180,
      rules
    );
    // Capped at 1.0 even when H > seasonLengthDays
    expect(longHorizonDemand).toBeCloseTo(1 * 500 * 10000 * 1.0 * 1.0, 5);
  });

  it("rejects CropPlot with unknown cropId in validation", () => {
    const result = validateCropPlot(
      {
        id: "invalid-crop",
        cropId: "sugarcane_unknown",
        areaHectares: 2,
        irrigationMethod: "flood",
      },
      rules
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toContain("validation.crop_unknown");
  });

  it("handles zero demand with positive supply and zero supply", () => {
    const zeroDemandWithSupply: VillageProfile = {
      ...baseVillage,
      population: 0,
      households: 0,
      livestock: { cattle: 0, buffalo: 0, goatSheep: 0 },
      crops: [],
    };
    const b1 = calculateWaterBudget(zeroDemandWithSupply, rules);
    expect(b1.totalDemandLiters).toBe(0);
    expect(b1.supplyToDemandRatio).toBe(1);
    expect(b1.daysOfSupply).toBe(0);
    expect(b1.perCapitaDailyLiters).toBe(0);

    const zeroAll: VillageProfile = {
      ...zeroDemandWithSupply,
      sources: [],
    };
    const b2 = calculateWaterBudget(zeroAll, rules);
    expect(b2.totalSupplyLiters).toBe(0);
    expect(b2.supplyToDemandRatio).toBe(0);
  });
});
