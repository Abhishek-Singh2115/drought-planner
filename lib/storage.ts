import demoVillageData from "../data/demo-village.json";
import { DEFAULT_LANGUAGE, STORAGE_KEYS } from "./constants";
import type {
  Language,
  UserSession,
  VillageProfile,
} from "./types";
import { validateVillageProfile } from "./validation";

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidVillageShape(value: unknown): value is VillageProfile {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.district !== "string" ||
    typeof value.state !== "string" ||
    typeof value.population !== "number" ||
    typeof value.households !== "number" ||
    typeof value.planningHorizonDays !== "number" ||
    typeof value.recentRainfallMm !== "number" ||
    typeof value.normalRainfallMm !== "number"
  ) {
    return false;
  }

  if (!isRecord(value.livestock)) return false;
  if (
    typeof value.livestock.cattle !== "number" ||
    typeof value.livestock.buffalo !== "number" ||
    typeof value.livestock.goatSheep !== "number"
  ) {
    return false;
  }

  if (!Array.isArray(value.sources) || !Array.isArray(value.crops)) {
    return false;
  }

  for (const src of value.sources) {
    if (
      !isRecord(src) ||
      typeof src.id !== "string" ||
      typeof src.name !== "string" ||
      typeof src.type !== "string" ||
      typeof src.capacityLiters !== "number" ||
      typeof src.currentStorageLiters !== "number" ||
      typeof src.dailyRechargeLiters !== "number" ||
      typeof src.isFunctional !== "boolean"
    ) {
      return false;
    }
  }

  for (const plot of value.crops) {
    if (
      !isRecord(plot) ||
      typeof plot.id !== "string" ||
      typeof plot.cropId !== "string" ||
      typeof plot.areaHectares !== "number" ||
      typeof plot.irrigationMethod !== "string"
    ) {
      return false;
    }
  }

  return validateVillageProfile(value as unknown as VillageProfile).valid;
}

function isValidSessionShape(value: unknown): value is UserSession {
  if (!isRecord(value)) return false;
  return (
    typeof value.username === "string" &&
    value.username.trim().length > 0 &&
    (value.role === "planner" || value.role === "officer") &&
    typeof value.villageId === "string" &&
    typeof value.loggedInAt === "string" &&
    value.loggedInAt.length > 0
  );
}

function readJsonUnknown(key: string): unknown {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or serialization failures in restricted environments.
  }
}

export function getDemoVillage(): VillageProfile {
  return structuredClone(demoVillageData as VillageProfile);
}

export function loadVillageProfile(): VillageProfile | null {
  const parsed = readJsonUnknown(STORAGE_KEYS.VILLAGE);
  return isValidVillageShape(parsed) ? parsed : null;
}

export function saveVillageProfile(village: VillageProfile): void {
  writeJson(STORAGE_KEYS.VILLAGE, village);
}

export function resetVillageProfile(): VillageProfile {
  const demo = getDemoVillage();
  saveVillageProfile(demo);
  return demo;
}

export function loadSession(): UserSession | null {
  const parsed = readJsonUnknown(STORAGE_KEYS.SESSION);
  return isValidSessionShape(parsed) ? parsed : null;
}

export function saveSession(session: UserSession): void {
  writeJson(STORAGE_KEYS.SESSION, session);
}

export function clearSession(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // Ignore storage errors.
  }
}

export function loadLanguage(): Language {
  const stored = readJsonUnknown(STORAGE_KEYS.LANGUAGE);
  return stored === "hi" || stored === "en" ? stored : DEFAULT_LANGUAGE;
}

export function saveLanguage(language: Language): void {
  writeJson(STORAGE_KEYS.LANGUAGE, language);
}
