import type {
  ActionPriority,
  IrrigationMethod,
  Language,
  RiskLevel,
  WaterSourceType,
} from "./types";

export const DEFAULT_LANGUAGE: Language = "en";

export const SUPPORTED_LANGUAGES: readonly Language[] = ["en", "hi"];

export const STORAGE_KEYS = {
  VILLAGE: "drought_app_village_v1",
  SESSION: "drought_app_session_v1",
  LANGUAGE: "drought_app_language_v1",
} as const;

export const WATER_SOURCE_TYPES: readonly WaterSourceType[] = [
  "borewell",
  "open_well",
  "pond",
  "check_dam",
  "canal",
  "tanker",
];

export const IRRIGATION_METHODS: readonly IrrigationMethod[] = [
  "flood",
  "drip",
  "sprinkler",
  "rainfed",
];

export const RISK_LEVELS: readonly RiskLevel[] = ["low", "medium", "high"];

export const ACTION_PRIORITY_ORDER: Record<ActionPriority, number> = {
  immediate: 0,
  short_term: 1,
  seasonal: 2,
};

export const DEFAULT_PLANNING_HORIZON_DAYS = 120;
