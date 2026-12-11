import Link from "next/link";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbHomeLabel?: string;
  breadcrumbHomeHref?: string;
  bandTone?: "well" | "clay";
  hideInPrint?: boolean;
  action?: ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbHomeLabel = "Home",
  breadcrumbHomeHref = "/dashboard",
  bandTone = "well",
  hideInPrint = false,
  action,
}: PageHeaderProps) {
  const bandClass = bandTone === "clay" ? "bg-clay" : "bg-well";

  return (
    <div className={hideInPrint ? "print:hidden" : ""}>
      <div
        className={`flex h-[120px] flex-col justify-between rounded-[8px] px-6 py-4 text-white ${bandClass}`}
      >
        <nav aria-label="Breadcrumb" className="text-xs text-white/85">
          <Link
            href={breadcrumbHomeHref}
            className="underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {breadcrumbHomeLabel}
          </Link>
          <span className="mx-1.5" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-white">{title}</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold leading-tight tracking-tight text-white sm:text-[32px]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-0.5 max-w-[70ch] truncate text-xs text-white/90 sm:text-sm">
                {subtitle}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
