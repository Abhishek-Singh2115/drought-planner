"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LANGUAGE } from "../lib/constants";
import { translate } from "../lib/i18n";
import {
  clearSession,
  getDemoVillage,
  loadLanguage,
  loadSession,
  loadVillageProfile,
  resetVillageProfile,
  saveLanguage,
  saveSession,
  saveVillageProfile,
} from "../lib/storage";
import type { Language, UserRole, UserSession, VillageProfile } from "../lib/types";

interface AppContextValue {
  hydrated: boolean;
  language: Language;
  session: UserSession | null;
  village: VillageProfile;
  setLanguage: (lang: Language) => void;
  login: (username: string, role: UserRole) => void;
  loadDemoSession: () => void;
  logout: () => void;
  updateVillage: (next: VillageProfile) => void;
  t: (key: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [session, setSession] = useState<UserSession | null>(null);
  const [village, setVillage] = useState<VillageProfile>(() => getDemoVillage());

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setLanguageState(loadLanguage());
      setSession(loadSession());
      setVillage(loadVillageProfile() ?? getDemoVillage());
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    saveLanguage(next);
  }, []);

  const login = useCallback(
    (username: string, role: UserRole) => {
      const nextSession: UserSession = {
        username: username.trim(),
        role,
        villageId: village.id,
        loggedInAt: new Date().toISOString(),
      };
      setSession(nextSession);
      saveSession(nextSession);
    },
    [village.id]
  );

  const loadDemoSession = useCallback(() => {
    const demo = resetVillageProfile();
    const demoSession: UserSession = {
      username: translate("login.demo_username", language),
      role: "planner",
      villageId: demo.id,
      loggedInAt: new Date().toISOString(),
    };
    setVillage(demo);
    setSession(demoSession);
    saveSession(demoSession);
  }, [language]);

  const logout = useCallback(() => {
    setSession(null);
    clearSession();
  }, []);

  const updateVillage = useCallback((next: VillageProfile) => {
    setVillage(next);
    saveVillageProfile(next);
  }, []);

  const t = useCallback(
    (key: string) => translate(key, language),
    [language]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      language,
      session,
      village,
      setLanguage,
      login,
      loadDemoSession,
      logout,
      updateVillage,
      t,
    }),
    [
      hydrated,
      language,
      session,
      village,
      setLanguage,
      login,
      loadDemoSession,
      logout,
      updateVillage,
      t,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
