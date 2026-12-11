import { describe, expect, it } from "vitest";
import demoVillage from "../data/demo-village.json";
import rulesData from "../data/rules.json";
import { calculateWaterBudget } from "../lib/budget";
import { translate } from "../lib/i18n";
import { assessDroughtRisk, calculateRiskScore } from "../lib/risk";
import type { RulesConfig, VillageProfile } from "../lib/types";

const rules = rulesData as RulesConfig;
const baseVillage = demoVillage as VillageProfile;

describe("drought risk assessment", () => {
  it("classifies a well-supplied village with normal rainfall as low risk", () => {
    const healthyVillage: VillageProfile = {
      ...baseVillage,
      recentRainfallMm: 470,
      normalRainfallMm: 480,
      sources: baseVillage.sources.map((s) => ({
        ...s,
        isFunctional: true,
        currentStorageLiters: s.capacityLiters,
      })),
    };
    const budget = calculateWaterBudget(healthyVillage, rules);
    const risk = assessDroughtRisk(healthyVillage, budget, rules);

    expect(risk.level).toBe("low");
    expect(risk.drivers).toEqual(["risk.driver.stable"]);
    expect(risk.score).toBeLessThan(20);
  });

  it("classifies zero supply / empty sources as high risk", () => {
    const dryVillage: VillageProfile = {
      ...baseVillage,
      sources: [],
    };
    const budget = calculateWaterBudget(dryVillage, rules);
    const risk = assessDroughtRisk(dryVillage, budget, rules);

    expect(risk.level).toBe("high");
    expect(risk.drivers).toContain("risk.driver.zero_supply");
  });

  it("triggers only medium risk when rainfall deficit is high but supply and sources are healthy", () => {
    const rainfallDeficitOnly: VillageProfile = {
      ...baseVillage,
      recentRainfallMm: 200,
      normalRainfallMm: 500, // 60% deficit (>= 40% high threshold)
      sources: baseVillage.sources.map((s) => ({
        ...s,
        isFunctional: true,
        currentStorageLiters: s.capacityLiters,
      })),
    };
    const budget = calculateWaterBudget(rainfallDeficitOnly, rules);
    // Ensure supply ratio is above medium threshold
    expect(budget.supplyToDemandRatio).toBeGreaterThanOrEqual(
      rules.risk.medium.maxSupplyRatio
    );

    const risk = assessDroughtRisk(rainfallDeficitOnly, budget, rules);
    expect(risk.level).toBe("medium");
    expect(risk.drivers).toContain("risk.driver.rainfall_deficit");
  });

  it("triggers high risk when high rainfall deficit combines with supply ratio below medium threshold", () => {
    const combinedStress: VillageProfile = {
      ...baseVillage,
      recentRainfallMm: 200,
      normalRainfallMm: 500, // 60% deficit
      sources: baseVillage.sources.map((s) => ({
        ...s,
        isFunctional: true,
      })),
      // Add irrigated crop to bring supplyToDemandRatio between 0.75 and 1.05
      crops: [
        {
          id: "stress-rice",
          cropId: "rice",
          areaHectares: 2.5,
          irrigationMethod: "flood",
        },
      ],
    };
    const budget = calculateWaterBudget(combinedStress, rules);
    expect(budget.supplyToDemandRatio).toBeGreaterThanOrEqual(
      rules.risk.high.maxSupplyRatio
    );
    expect(budget.supplyToDemandRatio).toBeLessThan(
      rules.risk.medium.maxSupplyRatio
    );

    const risk = assessDroughtRisk(combinedStress, budget, rules);
    expect(risk.level).toBe("high");
  });

  it("computes risk score using rules.json weights summing to 1", () => {
    const { supplyDeficit, rainfallDeficit, sourceFailure } =
      rules.risk.weights;
    expect(supplyDeficit + rainfallDeficit + sourceFailure).toBeCloseTo(1, 5);

    // At 0 supply ratio, 50% rainfall deficit, 50% functional sources:
    // C_supply = 100, C_rainfall = 50, C_source = 50
    const expected = Math.round(
      supplyDeficit * 100 + rainfallDeficit * 50 + sourceFailure * 50
    );
    expect(calculateRiskScore(0, 50, 0.5, rules)).toBe(expected);
  });

  it("respects exact risk threshold boundaries and i18n fallback", () => {
    // At exact 20% rainfall deficit with healthy supply & sources -> medium
    const exactMedRain: VillageProfile = {
      ...baseVillage,
      recentRainfallMm: 400,
      normalRainfallMm: 500,
      sources: baseVillage.sources.map((s) => ({
        ...s,
        isFunctional: true,
        currentStorageLiters: s.capacityLiters,
      })),
    };
    const b = calculateWaterBudget(exactMedRain, rules);
    expect(assessDroughtRisk(exactMedRain, b, rules).level).toBe("medium");

    // Unknown translation key falls back to the key itself
    expect(translate("nonexistent.key", "hi")).toBe("nonexistent.key");
    expect(translate("risk.level.low", "hi")).not.toBe("risk.level.low");
  });
});
