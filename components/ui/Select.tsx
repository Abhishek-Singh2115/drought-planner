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
        className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-[4px] border bg-paper px-3 py-2 text-base text-ink focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/25 ${
          error ? "border-risk-high" : "border-rule"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p role="alert" className="text-xs font-medium text-risk-high">
          {error}
        </p>
      ) : null}
    </div>
  );
}
