import { afterEach, beforeEach, describe, expect, it } from "vitest";
import demoVillage from "../data/demo-village.json";
import { STORAGE_KEYS } from "../lib/constants";
import {
  loadSession,
  loadVillageProfile,
  saveSession,
  saveVillageProfile,
} from "../lib/storage";
import type { UserSession, VillageProfile } from "../lib/types";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("storage validation and safety", () => {
  const originalWindow = globalThis.window;

  beforeEach(() => {
    const localStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage },
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      Object.defineProperty(globalThis, "window", {
        value: originalWindow,
        configurable: true,
        writable: true,
      });
    }
  });

  it("returns null for corrupted JSON in localStorage", () => {
    window.localStorage.setItem(STORAGE_KEYS.VILLAGE, "{broken-json");
    window.localStorage.setItem(STORAGE_KEYS.SESSION, "not-valid-json");

    expect(loadVillageProfile()).toBeNull();
    expect(loadSession()).toBeNull();
  });

  it("returns null for wrong-shape or invalid VillageProfile data", () => {
    // Missing livestock
    window.localStorage.setItem(
      STORAGE_KEYS.VILLAGE,
      JSON.stringify({ id: "v1", name: "Test" })
    );
    expect(loadVillageProfile()).toBeNull();

    // Negative population fails validateVillageProfile
    const badVillage: VillageProfile = {
      ...(demoVillage as VillageProfile),
      population: -10,
    };
    window.localStorage.setItem(
      STORAGE_KEYS.VILLAGE,
      JSON.stringify(badVillage)
    );
    expect(loadVillageProfile()).toBeNull();
  });

  it("returns null for wrong-shape or invalid UserSession data", () => {
    // Invalid role
    window.localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({
        username: "Asha",
        role: "admin",
        villageId: "demo-kothari",
        loggedInAt: "2026-01-01T00:00:00.000Z",
      })
    );
    expect(loadSession()).toBeNull();

    // Empty username
    window.localStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({
        username: "   ",
        role: "planner",
        villageId: "demo-kothari",
        loggedInAt: "2026-01-01T00:00:00.000Z",
      })
    );
    expect(loadSession()).toBeNull();
  });

  it("round-trips valid VillageProfile and UserSession", () => {
    const village = demoVillage as VillageProfile;
    const session: UserSession = {
      username: "Ramesh",
      role: "officer",
      villageId: village.id,
      loggedInAt: "2026-01-01T00:00:00.000Z",
    };

    saveVillageProfile(village);
    saveSession(session);

    expect(loadVillageProfile()).toEqual(village);
    expect(loadSession()).toEqual(session);
  });
});
