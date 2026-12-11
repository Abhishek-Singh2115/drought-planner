import { describe, expect, it } from "vitest";
import demoVillage from "../data/demo-village.json";
import rulesData from "../data/rules.json";
import type { RulesConfig, VillageProfile, WaterSource } from "../lib/types";
import {
  validateCropPlot,
  validateVillageProfile,
  validateWaterSource,
} from "../lib/validation";

const rules = rulesData as RulesConfig;
const baseVillage = demoVillage as VillageProfile;

const baseSource: WaterSource = {
  id: "src-1",
  name: "Test Pond",
  type: "pond",
  capacityLiters: 100000,
  currentStorageLiters: 50000,
  dailyRechargeLiters: 1000,
  isFunctional: true,
};

describe("validation", () => {
  it("accepts the demo village profile", () => {
    const result = validateVillageProfile(baseVillage, rules);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("rejects NaN values across village, source, and crop fields", () => {
    const villageResult = validateVillageProfile(
      {
        ...baseVillage,
        population: Number.NaN,
        households: Number.NaN,
        planningHorizonDays: Number.NaN,
        recentRainfallMm: Number.NaN,
        livestock: {
          cattle: Number.NaN,
          buffalo: 10,
          goatSheep: 10,
        },
      },
      rules
    );
    expect(villageResult.valid).toBe(false);
    expect(villageResult.errors).toContain("validation.population_non_negative");
    expect(villageResult.errors).toContain("validation.households_non_negative");
    expect(villageResult.errors).toContain("validation.horizon_positive");
    expect(villageResult.errors).toContain("validation.rainfall_non_negative");
    expect(villageResult.errors).toContain("validation.livestock_non_negative");

    const sourceResult = validateWaterSource({
      ...baseSource,
      capacityLiters: Number.NaN,
    });
    expect(sourceResult.valid).toBe(false);
    expect(sourceResult.errors).toContain("validation.source_numbers_non_negative");

    const cropResult = validateCropPlot(
      {
        id: "c-nan",
        cropId: "wheat",
        areaHectares: Number.NaN,
        irrigationMethod: "flood",
      },
      rules
    );
    expect(cropResult.valid).toBe(false);
    expect(cropResult.errors).toContain("validation.crop_area_positive");
  });

  it("rejects Infinity and -Infinity values", () => {
    const villageResult = validateVillageProfile(
      {
        ...baseVillage,
        population: Number.POSITIVE_INFINITY,
        normalRainfallMm: Number.POSITIVE_INFINITY,
        planningHorizonDays: Number.POSITIVE_INFINITY,
      },
      rules
    );
    expect(villageResult.valid).toBe(false);
    expect(villageResult.errors).toContain("validation.population_non_negative");
    expect(villageResult.errors).toContain("validation.rainfall_non_negative");
    expect(villageResult.errors).toContain("validation.horizon_positive");

    const sourceResult = validateWaterSource({
      ...baseSource,
      dailyRechargeLiters: Number.POSITIVE_INFINITY,
    });
    expect(sourceResult.valid).toBe(false);
    expect(sourceResult.errors).toContain("validation.source_numbers_non_negative");

    const cropResult = validateCropPlot(
      {
        id: "c-inf",
        cropId: "wheat",
        areaHectares: Number.POSITIVE_INFINITY,
        irrigationMethod: "drip",
      },
      rules
    );
    expect(cropResult.valid).toBe(false);
    expect(cropResult.errors).toContain("validation.crop_area_positive");
  });

  it("rejects negative numbers", () => {
    const villageResult = validateVillageProfile(
      {
        ...baseVillage,
        population: -1,
        households: -2,
        recentRainfallMm: -5,
        livestock: { cattle: -1, buffalo: 0, goatSheep: 0 },
      },
      rules
    );
    expect(villageResult.valid).toBe(false);
    expect(villageResult.errors).toContain("validation.population_non_negative");
    expect(villageResult.errors).toContain("validation.households_non_negative");
    expect(villageResult.errors).toContain("validation.rainfall_non_negative");
    expect(villageResult.errors).toContain("validation.livestock_non_negative");

    const sourceResult = validateWaterSource({
      ...baseSource,
      currentStorageLiters: -10,
    });
    expect(sourceResult.valid).toBe(false);
    expect(sourceResult.errors).toContain("validation.source_numbers_non_negative");
  });

  it("rejects unknown cropId and areaHectares <= 0", () => {
    const unknownCrop = validateCropPlot(
      {
        id: "c-bad",
        cropId: "invalid_crop",
        areaHectares: 2,
        irrigationMethod: "flood",
      },
      rules
    );
    expect(unknownCrop.valid).toBe(false);
    expect(unknownCrop.errors).toContain("validation.crop_unknown");

    const zeroArea = validateCropPlot(
      {
        id: "c-zero",
        cropId: "wheat",
        areaHectares: 0,
        irrigationMethod: "flood",
      },
      rules
    );
    expect(zeroArea.valid).toBe(false);
    expect(zeroArea.errors).toContain("validation.crop_area_positive");

    const negativeArea = validateCropPlot(
      {
        id: "c-neg",
        cropId: "wheat",
        areaHectares: -3,
        irrigationMethod: "flood",
      },
      rules
    );
    expect(negativeArea.valid).toBe(false);
    expect(negativeArea.errors).toContain("validation.crop_area_positive");
  });

  it("rejects currentStorageLiters greater than capacityLiters", () => {
    const result = validateWaterSource({
      ...baseSource,
      capacityLiters: 1000,
      currentStorageLiters: 1001,
    });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("validation.source_storage_exceeds_capacity");
  });

  it("rejects empty or whitespace-only village and source names", () => {
    const villageResult = validateVillageProfile(
      {
        ...baseVillage,
        name: "   ",
      },
      rules
    );
    expect(villageResult.valid).toBe(false);
    expect(villageResult.errors).toContain("validation.village_name_required");

    const sourceResult = validateWaterSource({
      ...baseSource,
      name: "",
    });
    expect(sourceResult.valid).toBe(false);
    expect(sourceResult.errors).toContain("validation.source_name_required");
  });
});
