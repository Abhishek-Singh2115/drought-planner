import rulesData from "../data/rules.json";
import type {
  BudgetBreakdown,
  RiskAssessment,
  RiskLevel,
  RulesConfig,
  VillageProfile,
} from "./types";

const defaultRules = rulesData as RulesConfig;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateRainfallDeficitPercent(
  recentRainfallMm: number,
  normalRainfallMm: number
): number {
  if (normalRainfallMm <= 0) {
    return 0;
  }

  return Math.max(
    0,
    ((normalRainfallMm - recentRainfallMm) / normalRainfallMm) * 100
  );
}

export function calculateFunctionalSourceRatio(village: VillageProfile): number {
  if (village.sources.length === 0) {
    return 0;
  }

  const functionalCount = village.sources.filter((s) => s.isFunctional).length;
  return functionalCount / village.sources.length;
}

export function calculateRiskScore(
  supplyDemandRatio: number,
  rainfallDeficitPercent: number,
  functionalSourceRatio: number,
  rules: RulesConfig = defaultRules
): number {
  const mediumMaxSupply = rules.risk.medium.maxSupplyRatio;
  const { supplyDeficit, rainfallDeficit, sourceFailure } = rules.risk.weights;

  const supplyComponent =
    mediumMaxSupply > 0
      ? clamp((mediumMaxSupply - supplyDemandRatio) / mediumMaxSupply, 0, 1) * 100
      : 0;
  const rainfallComponent = clamp(rainfallDeficitPercent, 0, 100);
  const sourceComponent = clamp(1 - functionalSourceRatio, 0, 1) * 100;

  const weighted =
    supplyDeficit * supplyComponent +
    rainfallDeficit * rainfallComponent +
    sourceFailure * sourceComponent;

  return Math.round(clamp(weighted, 0, 100));
}

export function assessDroughtRisk(
  village: VillageProfile,
  budget: BudgetBreakdown,
  rules: RulesConfig = defaultRules
): RiskAssessment {
  const rainfallDeficitPercent = calculateRainfallDeficitPercent(
    village.recentRainfallMm,
    village.normalRainfallMm
  );
  const functionalSourceRatio = calculateFunctionalSourceRatio(village);
  const { supplyToDemandRatio, totalSupplyLiters } = budget;
  const { high, medium } = rules.risk;

  const hasZeroSupply = totalSupplyLiters <= 0;
  const hasHighSupplyDeficit = supplyToDemandRatio < high.maxSupplyRatio;
  const hasMediumSupplyDeficit = supplyToDemandRatio < medium.maxSupplyRatio;
  const hasHighRainfallDeficit =
    rainfallDeficitPercent >= high.minRainfallDeficitPercent;
  const hasMediumRainfallDeficit =
    rainfallDeficitPercent >= medium.minRainfallDeficitPercent;
  const hasHighSourceFailure =
    functionalSourceRatio < high.minFunctionalSourceRatio;
  const hasMediumSourceFailure =
    functionalSourceRatio < medium.minFunctionalSourceRatio;

  let level: RiskLevel = "low";

  if (
    hasZeroSupply ||
    hasHighSupplyDeficit ||
    (hasHighRainfallDeficit && hasMediumSupplyDeficit) ||
    hasHighSourceFailure
  ) {
    level = "high";
  } else if (
    hasMediumSupplyDeficit ||
    hasMediumRainfallDeficit ||
    hasMediumSourceFailure
  ) {
    level = "medium";
  }

  const drivers: string[] = [];
  if (hasZeroSupply) {
    drivers.push("risk.driver.zero_supply");
  } else if (hasMediumSupplyDeficit) {
    drivers.push("risk.driver.supply_deficit");
  }
  if (hasMediumRainfallDeficit) {
    drivers.push("risk.driver.rainfall_deficit");
  }
  if (hasMediumSourceFailure) {
    drivers.push("risk.driver.source_failure");
  }
  if (drivers.length === 0) {
    drivers.push("risk.driver.stable");
  }

  const score = calculateRiskScore(
    supplyToDemandRatio,
    rainfallDeficitPercent,
    functionalSourceRatio,
    rules
  );

  return {
    level,
    score,
    supplyDemandRatio: supplyToDemandRatio,
    rainfallDeficitPercent,
    functionalSourceRatio,
    drivers,
  };
}
