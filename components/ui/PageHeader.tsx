import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="contour-bg border-b border-rule pb-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold leading-[1.18] tracking-[-0.02em] text-ink sm:text-[42px] sm:leading-[48px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-sm text-ink-muted sm:text-base">
              {subtitle}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}
