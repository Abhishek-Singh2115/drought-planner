"use client";

import { Menu, X } from "lucide-react";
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
    <header className="border-b border-rule bg-paper print:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5">
        <Link
          href={session ? "/dashboard" : "/login"}
          className="flex min-w-0 items-center gap-2 rounded-[4px] focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
        >
          <svg
            viewBox="0 0 20 24"
            className="h-5 w-4 shrink-0 text-well"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M10 1C10 1 2 10.2 2 15.5C2 19.6 5.6 23 10 23C14.4 23 18 19.6 18 15.5C18 10.2 10 1 10 1Z" />
          </svg>
          <span className="font-serif text-base font-semibold tracking-tight text-ink min-[380px]:hidden">
            {t("app.short_title")}
          </span>
          <span className="hidden truncate font-serif text-base font-semibold tracking-tight text-ink min-[380px]:inline sm:text-lg">
            {t("app.title")}
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label={t("aria.main_nav")}>
          {session
            ? NAV_LINKS.map(({ href, key }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`whitespace-nowrap text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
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

        <div className="flex shrink-0 items-center gap-4">
          <LanguageToggle />

          {session ? (
            <div className="hidden items-baseline gap-2 border-l border-rule pl-4 sm:flex">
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
              className="hidden text-xs font-semibold uppercase tracking-[0.06em] text-clay underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-clay lg:inline-block"
            >
              {t("nav.logout")}
            </button>
          ) : null}

          {session ? (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={t("nav.menu")}
              className="inline-flex items-center justify-center rounded-[4px] border border-rule bg-paper p-1.5 text-ink hover:bg-paper-alt focus:outline-none focus-visible:ring-2 focus-visible:ring-clay lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>
      </div>

      {session && menuOpen ? (
        <nav
          className="border-t border-rule bg-paper-alt/50 px-4 py-3 lg:hidden"
          aria-label={t("aria.mobile_nav")}
        >
          <div className="flex flex-col divide-y divide-rule">
            {NAV_LINKS.map(({ href, key }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`py-2.5 text-sm ${
                    active
                      ? "font-semibold text-clay underline decoration-clay underline-offset-4"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {t(key)}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="py-2.5 text-left text-xs font-semibold uppercase tracking-[0.06em] text-clay"
            >
              {t("nav.logout")}
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
