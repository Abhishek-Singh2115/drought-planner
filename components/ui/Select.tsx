import { AlertCircle } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  error?: string | null;
  children: ReactNode;
}

export function Select({
  label,
  id,
  error,
  children,
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted"
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={`min-h-[44px] w-full rounded-[6px] border bg-surface px-3 py-2 text-base text-ink transition-colors duration-150 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/25 ${
          error ? "border-risk-high" : "border-rule"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p
          role="alert"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-risk-high"
        >
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
