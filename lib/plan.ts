import rulesData from "../data/rules.json";
import { ACTION_PRIORITY_ORDER } from "./constants";
import type {
  ActionItem,
  CropRule,
  DroughtPlan,
  RiskLevel,
  RulesConfig,
} from "./types";

const defaultRules = rulesData as RulesConfig;

export function selectActionsForRisk(
  riskLevel: RiskLevel,
  rules: RulesConfig = defaultRules
): ActionItem[] {
  return rules.actions
    .filter((action) => action.applicableRiskLevels.includes(riskLevel))
    .slice()
    .sort(
      (a, b) =>
        ACTION_PRIORITY_ORDER[a.priority] - ACTION_PRIORITY_ORDER[b.priority]
    );
}

export function selectCropsForRisk(
  riskLevel: RiskLevel,
  rules: RulesConfig = defaultRules
): { recommendedCrops: CropRule[]; cropsToAvoid: CropRule[] } {
  const recommendedCrops = rules.crops
    .filter((crop) => crop.suitableRiskLevels.includes(riskLevel))
    .slice()
    .sort((a, b) => a.waterMmPerSeason - b.waterMmPerSeason);

  const cropsToAvoid = rules.crops
    .filter((crop) => !crop.suitableRiskLevels.includes(riskLevel))
    .slice()
    .sort((a, b) => b.waterMmPerSeason - a.waterMmPerSeason);

  return { recommendedCrops, cropsToAvoid };
}

export function generateDroughtPlan(
  riskLevel: RiskLevel,
  rules: RulesConfig = defaultRules
): DroughtPlan {
  const actions = selectActionsForRisk(riskLevel, rules);
  const { recommendedCrops, cropsToAvoid } = selectCropsForRisk(
    riskLevel,
    rules
  );

  return {
    riskLevel,
    actions,
    recommendedCrops,
    cropsToAvoid,
  };
}
