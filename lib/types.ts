export type Language = "en" | "hi";

export type WaterSourceType =
  | "borewell"
  | "open_well"
  | "pond"
  | "check_dam"
  | "canal"
  | "tanker";

export interface WaterSource {
  id: string;
  name: string;
  type: WaterSourceType;
  capacityLiters: number;
  currentStorageLiters: number;
  dailyRechargeLiters: number;
  isFunctional: boolean;
}

export interface LivestockCounts {
  cattle: number;
  buffalo: number;
  goatSheep: number;
}

export type IrrigationMethod = "flood" | "drip" | "sprinkler" | "rainfed";

export interface CropPlot {
  id: string;
  cropId: string;
  areaHectares: number;
  irrigationMethod: IrrigationMethod;
}

export interface VillageProfile {
  id: string;
  name: string;
  district: string;
  state: string;
  population: number;
  households: number;
  planningHorizonDays: number;
  recentRainfallMm: number;
  normalRainfallMm: number;
  livestock: LivestockCounts;
  sources: WaterSource[];
  crops: CropPlot[];
}

export interface BudgetBreakdown {
  totalSupplyLiters: number;
  domesticDemandLiters: number;
  livestockDemandLiters: number;
  agriculturalDemandLiters: number;
  totalDemandLiters: number;
  balanceLiters: number;
  supplyToDemandRatio: number;
  perCapitaDailyLiters: number;
  daysOfSupply: number;
}

export type RiskLevel = "low" | "medium" | "high";

export interface RiskAssessment {
  level: RiskLevel;
  score: number;
  supplyDemandRatio: number;
  rainfallDeficitPercent: number;
  functionalSourceRatio: number;
  drivers: string[];
}

export type ActionPriority = "immediate" | "short_term" | "seasonal";

export type ActionCategory =
  | "conservation"
  | "supply"
  | "agriculture"
  | "governance";

export interface ActionItem {
  id: string;
  titleKey: string;
  descriptionKey: string;
  priority: ActionPriority;
  category: ActionCategory;
  applicableRiskLevels: RiskLevel[];
}

export type WaterNeedCategory = "low" | "medium" | "high";

export interface CropRule {
  cropId: string;
  nameKey: string;
  waterNeedCategory: WaterNeedCategory;
  waterMmPerSeason: number;
  seasonLengthDays: number;
  suitableRiskLevels: RiskLevel[];
  reasonKey: string;
}

export interface DroughtPlan {
  riskLevel: RiskLevel;
  actions: ActionItem[];
  recommendedCrops: CropRule[];
  cropsToAvoid: CropRule[];
}

export interface DemandNorms {
  domesticLitersPerPersonPerDay: number;
  livestockLitersPerDay: {
    cattle: number;
    buffalo: number;
    goatSheep: number;
  };
  litersPerHectareMm: number;
}

export interface RiskThresholds {
  high: {
    maxSupplyRatio: number;
    minRainfallDeficitPercent: number;
    minFunctionalSourceRatio: number;
  };
  medium: {
    maxSupplyRatio: number;
    minRainfallDeficitPercent: number;
    minFunctionalSourceRatio: number;
  };
  weights: {
    supplyDeficit: number;
    rainfallDeficit: number;
    sourceFailure: number;
  };
}

export interface RulesConfig {
  demandNorms: DemandNorms;
  irrigationMultipliers: Record<IrrigationMethod, number>;
  risk: RiskThresholds;
  actions: ActionItem[];
  crops: CropRule[];
}

export type UserRole = "planner" | "officer";

export interface UserSession {
  username: string;
  role: UserRole;
  villageId: string;
  loggedInAt: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export type TranslationDictionary = Record<string, string>;

export type TranslationsMap = Record<Language, TranslationDictionary>;
