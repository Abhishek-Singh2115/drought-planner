import type { ReactNode } from "react";

type BadgeTone = "neutral" | "clay" | "well" | "low" | "medium" | "high";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-rule bg-paper-alt text-ink-muted",
  clay: "border-clay/40 bg-clay/10 text-clay",
  well: "border-well/40 bg-well/10 text-well",
  low: "border-risk-low/40 bg-risk-low-bg text-risk-low",
  medium: "border-risk-medium/40 bg-risk-medium-bg text-risk-medium",
  high: "border-risk-high/40 bg-risk-high-bg text-risk-high",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
