import demoVillageData from "../data/demo-village.json";
import { DEFAULT_LANGUAGE, STORAGE_KEYS } from "./constants";
import type { Language, UserSession, VillageProfile } from "./types";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string): T | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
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

export function loadVillageProfile(): VillageProfile {
  return readJson<VillageProfile>(STORAGE_KEYS.VILLAGE) ?? getDemoVillage();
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
  return readJson<UserSession>(STORAGE_KEYS.SESSION);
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
  const stored = readJson<Language>(STORAGE_KEYS.LANGUAGE);
  return stored === "hi" || stored === "en" ? stored : DEFAULT_LANGUAGE;
}

export function saveLanguage(language: Language): void {
  writeJson(STORAGE_KEYS.LANGUAGE, language);
}
