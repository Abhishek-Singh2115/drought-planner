import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-clay text-white hover:bg-clay-hover border border-clay",
  secondary: "bg-surface text-ink border border-rule hover:bg-paper-alt",
  ghost:
    "bg-transparent text-ink-muted hover:text-ink hover:underline border border-transparent",
  danger: "bg-risk-high text-white hover:opacity-90 border border-risk-high",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs gap-1.5",
  md: "min-h-[44px] px-4 py-2 text-sm gap-2",
  lg: "min-h-[48px] px-5 py-2.5 text-base gap-2",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-[6px] font-semibold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
