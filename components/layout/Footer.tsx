"use client";

import Link from "next/link";
import { useApp } from "../AppProvider";
import { LanguageToggle } from "../LanguageToggle";

const FOOTER_LINKS = [
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/sources", key: "nav.sources" },
  { href: "/budget", key: "nav.budget" },
  { href: "/risk", key: "nav.risk" },
  { href: "/plan", key: "nav.plan" },
  { href: "/report", key: "nav.report" },
] as const;

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="border-t border-rule bg-surface py-6 print:hidden">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-serif text-sm font-bold text-ink">
            {t("app.title")}
          </p>
          <p className="text-xs text-ink-muted">{t("footer.note")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <nav
            aria-label={t("aria.main_nav")}
            className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted"
          >
            {FOOTER_LINKS.map(({ href, key }) => (
              <Link
                key={href}
                href={href}
                className="hover:text-ink hover:underline"
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <LanguageToggle />
        </div>
      </div>
    </footer>
  );
}
