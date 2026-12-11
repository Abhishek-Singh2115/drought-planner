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
      className="inline-flex items-center gap-1 rounded-[6px] border border-rule bg-paper p-0.5 text-xs"
      role="group"
      aria-label={t("aria.language")}
    >
      <button
        type="button"
        onClick={() => toggle("en")}
        aria-pressed={language === "en"}
        className={`min-h-[36px] min-w-[36px] rounded-[4px] px-2.5 py-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
          language === "en"
            ? "bg-surface font-bold text-ink underline decoration-clay decoration-2 underline-offset-4"
            : "font-medium text-ink-muted hover:text-ink"
        }`}
      >
        {t("lang.en")}
      </button>
      <button
        type="button"
        onClick={() => toggle("hi")}
        aria-pressed={language === "hi"}
        className={`min-h-[36px] min-w-[36px] rounded-[4px] px-2.5 py-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
          language === "hi"
            ? "bg-surface font-bold text-ink underline decoration-clay decoration-2 underline-offset-4"
            : "font-medium text-ink-muted hover:text-ink"
        }`}
      >
        {t("lang.hi")}
      </button>
    </div>
  );
}
