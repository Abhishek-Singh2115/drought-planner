import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string | null;
}

export function Input({
  label,
  id,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-[4px] border bg-paper px-3 py-2 text-base text-ink placeholder:text-ink-muted/70 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/25 ${
          error ? "border-risk-high" : "border-rule"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p role="alert" className="text-xs font-medium text-risk-high">
          {error}
        </p>
      ) : null}
    </div>
  );
}
