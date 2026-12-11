"use client";

import { Droplets, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "../AppProvider";
import { LanguageToggle } from "../LanguageToggle";

const NAV_LINKS = [
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/sources", key: "nav.sources" },
  { href: "/budget", key: "nav.budget" },
  { href: "/risk", key: "nav.risk" },
  { href: "/plan", key: "nav.plan" },
  { href: "/report", key: "nav.report" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, logout, t } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-surface print:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
        <Link
          href={session ? "/dashboard" : "/"}
          className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
        >
          <Droplets
            className="h-5 w-5 shrink-0 text-well"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-serif text-base font-bold tracking-tight text-ink min-[380px]:hidden">
            {t("app.short_title")}
          </span>
          <span className="hidden truncate font-serif text-base font-bold tracking-tight text-ink min-[380px]:inline sm:text-lg">
            {t("app.title")}
          </span>
        </Link>

        <nav
          className="hidden items-center gap-5 lg:flex"
          aria-label={t("aria.main_nav")}
        >
          {session
            ? NAV_LINKS.map(({ href, key }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`inline-flex min-h-[44px] items-center whitespace-nowrap text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
                      active
                        ? "font-semibold text-ink underline decoration-clay decoration-2 underline-offset-8"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {t(key)}
                  </Link>
                );
              })
            : null}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <LanguageToggle />

          {session ? (
            <div className="hidden items-baseline gap-2 border-l border-rule pl-3 sm:flex">
              <span className="max-w-[120px] truncate text-xs font-semibold text-ink">
                {session.username}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                {t(`login.role.${session.role}`)}
              </span>
            </div>
          ) : null}

          {session ? (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden min-h-[44px] items-center rounded-[6px] px-2 text-xs font-semibold uppercase tracking-[0.06em] text-clay underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-clay lg:inline-flex"
            >
              {t("nav.logout")}
            </button>
          ) : null}

          {session ? (
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label={t("nav.menu")}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-rule bg-surface text-ink transition-colors duration-150 hover:bg-paper-alt focus:outline-none focus-visible:ring-2 focus-visible:ring-clay lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {session ? (
        <div
          className={`fixed inset-0 z-50 flex flex-col bg-surface transition-transform duration-200 lg:hidden ${
            menuOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
          }`}
          aria-hidden={!menuOpen}
        >
          <div className="flex items-center justify-between border-b border-rule px-4 py-3">
            <span className="font-serif text-lg font-bold text-ink">
              {t("app.title")}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t("nav.close")}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[6px] border border-rule text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
            >
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <nav
            className="flex flex-1 flex-col divide-y divide-rule overflow-y-auto px-4 py-4"
            aria-label={t("aria.mobile_nav")}
          >
            {NAV_LINKS.map(({ href, key }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[48px] items-center text-base ${
                    active
                      ? "font-semibold text-clay underline decoration-clay underline-offset-4"
                      : "text-ink"
                  }`}
                >
                  {t(key)}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex min-h-[48px] items-center text-left text-base font-semibold text-clay"
            >
              {t("nav.logout")}
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
