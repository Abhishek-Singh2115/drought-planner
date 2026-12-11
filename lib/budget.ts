import rulesData from "../data/rules.json";
import type {
  BudgetBreakdown,
  CropPlot,
  CropRule,
  RulesConfig,
  VillageProfile,
  WaterSource,
} from "./types";

const defaultRules = rulesData as RulesConfig;

export function calculateSourceSupplyLiters(
  source: WaterSource,
  planningHorizonDays: number
): number {
  if (!source.isFunctional || planningHorizonDays <= 0) {
    return 0;
  }

  const usableStorage = Math.min(
    Math.max(0, source.currentStorageLiters),
    Math.max(0, source.capacityLiters)
  );
  const recharge = Math.max(0, source.dailyRechargeLiters) * planningHorizonDays;

  return usableStorage + recharge;
}

export function calculateTotalSupplyLiters(
  sources: readonly WaterSource[],
  planningHorizonDays: number
): number {
  return sources.reduce(
    (sum, source) => sum + calculateSourceSupplyLiters(source, planningHorizonDays),
    0
  );
}

export function calculateDomesticDemandLiters(
  population: number,
  planningHorizonDays: number,
  rules: RulesConfig = defaultRules
): number {
  if (population <= 0 || planningHorizonDays <= 0) {
    return 0;
  }

  return (
    population *
    rules.demandNorms.domesticLitersPerPersonPerDay *
    planningHorizonDays
  );
}

export function calculateLivestockDemandLiters(
  village: VillageProfile,
  rules: RulesConfig = defaultRules
): number {
  const { planningHorizonDays, livestock } = village;
  if (planningHorizonDays <= 0) {
    return 0;
  }

  const norms = rules.demandNorms.livestockLitersPerDay;
  const dailyDemand =
    Math.max(0, livestock.cattle) * norms.cattle +
    Math.max(0, livestock.buffalo) * norms.buffalo +
    Math.max(0, livestock.goatSheep) * norms.goatSheep;

  return dailyDemand * planningHorizonDays;
}

export function calculateCropDemandLiters(
  plot: CropPlot,
  planningHorizonDays: number,
  cropRule: CropRule | undefined,
  rules: RulesConfig = defaultRules
): number {
  if (!cropRule || plot.areaHectares <= 0 || planningHorizonDays <= 0) {
    return 0;
  }

  const irrigationMultiplier =
    rules.irrigationMultipliers[plot.irrigationMethod] ?? 1;
  const seasonScale =
    cropRule.seasonLengthDays > 0
      ? Math.min(1, planningHorizonDays / cropRule.seasonLengthDays)
      : 1;

  return (
    plot.areaHectares *
    cropRule.waterMmPerSeason *
    rules.demandNorms.litersPerHectareMm *
    irrigationMultiplier *
    seasonScale
  );
}

export function calculateAgriculturalDemandLiters(
  crops: readonly CropPlot[],
  planningHorizonDays: number,
  rules: RulesConfig = defaultRules
): number {
  const cropMap = new Map<string, CropRule>(
    rules.crops.map((crop) => [crop.cropId, crop])
  );

  return crops.reduce((sum, plot) => {
    const rule = cropMap.get(plot.cropId);
    return sum + calculateCropDemandLiters(plot, planningHorizonDays, rule, rules);
  }, 0);
}

export function calculateWaterBudget(
  village: VillageProfile,
  rules: RulesConfig = defaultRules
): BudgetBreakdown {
  const horizon = Math.max(0, village.planningHorizonDays);
  const totalSupplyLiters = calculateTotalSupplyLiters(village.sources, horizon);
  const domesticDemandLiters = calculateDomesticDemandLiters(
    village.population,
    horizon,
    rules
  );
  const livestockDemandLiters = calculateLivestockDemandLiters(village, rules);
  const agriculturalDemandLiters = calculateAgriculturalDemandLiters(
    village.crops,
    horizon,
    rules
  );
  const totalDemandLiters =
    domesticDemandLiters + livestockDemandLiters + agriculturalDemandLiters;
  const balanceLiters = totalSupplyLiters - totalDemandLiters;

  const supplyToDemandRatio =
    totalDemandLiters > 0
      ? totalSupplyLiters / totalDemandLiters
      : totalSupplyLiters > 0
        ? 1
        : 0;

  const perCapitaDailyLiters =
    village.population > 0 && horizon > 0
      ? totalSupplyLiters / (village.population * horizon)
      : 0;

  const dailyDemand = horizon > 0 ? totalDemandLiters / horizon : 0;
  const daysOfSupply = dailyDemand > 0 ? totalSupplyLiters / dailyDemand : 0;

  return {
    totalSupplyLiters,
    domesticDemandLiters,
    livestockDemandLiters,
    agriculturalDemandLiters,
    totalDemandLiters,
    balanceLiters,
    supplyToDemandRatio,
    perCapitaDailyLiters,
    daysOfSupply,
  };
}
