"use client";

import { useApp } from "./AppProvider";
import type { Language } from "../lib/types";

export function LanguageToggle() {
  const { language, setLanguage, t } = useApp();

  const toggle = (next: Language) => {
    setLanguage(next);
  };

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs"
      role="group"
      aria-label={t("aria.language")}
    >
      <button
        type="button"
        onClick={() => toggle("en")}
        aria-pressed={language === "en"}
        className={`rounded-[4px] px-1 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
          language === "en"
            ? "font-bold text-ink underline decoration-clay decoration-2 underline-offset-4"
            : "font-medium text-ink-muted hover:text-ink"
        }`}
      >
        {t("lang.en")}
      </button>
      <span className="text-rule" aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => toggle("hi")}
        aria-pressed={language === "hi"}
        className={`rounded-[4px] px-1 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
          language === "hi"
            ? "font-bold text-ink underline decoration-clay decoration-2 underline-offset-4"
            : "font-medium text-ink-muted hover:text-ink"
        }`}
      >
        {t("lang.hi")}
      </button>
    </div>
  );
}
