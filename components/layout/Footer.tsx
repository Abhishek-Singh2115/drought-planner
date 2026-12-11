"use client";

import { useApp } from "../AppProvider";

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="border-t border-rule bg-paper py-5 print:hidden">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-ink-muted sm:flex-row sm:text-left">
        <span className="font-serif font-semibold text-ink">
          {t("app.title")}
        </span>
        <span>{t("footer.note")}</span>
      </div>
    </footer>
  );
}
