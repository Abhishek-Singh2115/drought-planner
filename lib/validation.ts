import rulesData from "../data/rules.json";
import type {
  CropPlot,
  RulesConfig,
  ValidationResult,
  VillageProfile,
  WaterSource,
} from "./types";

const defaultRules = rulesData as RulesConfig;

function isFiniteNonNegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function isFinitePositive(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

export function validateWaterSource(source: WaterSource): ValidationResult {
  const errors: string[] = [];

  if (!source.name.trim()) {
    errors.push("validation.source_name_required");
  }

  if (
    !isFiniteNonNegative(source.capacityLiters) ||
    !isFiniteNonNegative(source.currentStorageLiters) ||
    !isFiniteNonNegative(source.dailyRechargeLiters)
  ) {
    errors.push("validation.source_numbers_non_negative");
  } else if (source.currentStorageLiters > source.capacityLiters) {
    errors.push("validation.source_storage_exceeds_capacity");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCropPlot(
  plot: CropPlot,
  rules: RulesConfig = defaultRules
): ValidationResult {
  const errors: string[] = [];
  const knownCropIds = new Set(rules.crops.map((crop) => crop.cropId));

  if (!knownCropIds.has(plot.cropId)) {
    errors.push("validation.crop_unknown");
  }

  if (!isFinitePositive(plot.areaHectares)) {
    errors.push("validation.crop_area_positive");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateVillageProfile(
  village: VillageProfile,
  rules: RulesConfig = defaultRules
): ValidationResult {
  const errors: string[] = [];

  if (!village.name.trim()) {
    errors.push("validation.village_name_required");
  }

  if (!isFiniteNonNegative(village.population)) {
    errors.push("validation.population_non_negative");
  }

  if (!isFiniteNonNegative(village.households)) {
    errors.push("validation.households_non_negative");
  }

  if (!isFinitePositive(village.planningHorizonDays)) {
    errors.push("validation.horizon_positive");
  }

  if (
    !isFiniteNonNegative(village.recentRainfallMm) ||
    !isFiniteNonNegative(village.normalRainfallMm)
  ) {
    errors.push("validation.rainfall_non_negative");
  }

  if (
    !isFiniteNonNegative(village.livestock.cattle) ||
    !isFiniteNonNegative(village.livestock.buffalo) ||
    !isFiniteNonNegative(village.livestock.goatSheep)
  ) {
    errors.push("validation.livestock_non_negative");
  }

  for (const source of village.sources) {
    const sourceResult = validateWaterSource(source);
    errors.push(...sourceResult.errors);
  }

  for (const plot of village.crops) {
    const plotResult = validateCropPlot(plot, rules);
    errors.push(...plotResult.errors);
  }

  return {
    valid: errors.length === 0,
    errors: Array.from(new Set(errors)),
  };
}
