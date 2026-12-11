import type { CSSProperties } from "react";
import type { RiskLevel } from "../lib/types";

interface RiskBadgeProps {
  level: RiskLevel;
  label: string;
  score?: number;
  variant?: "stamp" | "gauge";
}

const STAMP_STYLES: Record<RiskLevel, string> = {
  low: "border-risk-low bg-risk-low-bg text-risk-low outline-risk-low/50",
  medium:
    "border-risk-medium bg-risk-medium-bg text-risk-medium outline-risk-medium/50",
  high: "border-risk-high bg-risk-high-bg text-risk-high outline-risk-high/50",
};

const STROKE_COLORS: Record<RiskLevel, string> = {
  low: "var(--risk-low)",
  medium: "var(--risk-medium)",
  high: "var(--risk-high)",
};

export function RiskBadge({
  level,
  label,
  score,
  variant = "stamp",
}: RiskBadgeProps) {
  const stamp = (
    <span
      className={`inline-flex -rotate-2 items-center gap-2 rounded-[4px] border-2 px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] outline outline-1 outline-offset-2 print:rotate-0 ${STAMP_STYLES[level]}`}
    >
      <span>{label}</span>
      {typeof score === "number" ? (
        <span className="tabular-nums">· {score}/100</span>
      ) : null}
    </span>
  );

  if (variant === "gauge") {
    const safeScore =
      typeof score === "number" ? Math.min(100, Math.max(0, score)) : 0;
    const radius = 64;
    const arcLength = Math.PI * radius;
    const dashOffset = arcLength * (1 - safeScore / 100);
    const gaugeStyle = {
      "--gauge-arc": `${arcLength}`,
      "--gauge-offset": `${dashOffset}`,
    } as CSSProperties;

    return (
      <div className="flex flex-col items-center gap-3">
        <svg
          viewBox="0 0 160 98"
          className="h-28 w-44 overflow-visible"
          role="img"
          aria-label={`${label} ${safeScore}/100`}
        >
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke="var(--rule)"
            strokeWidth="10"
            strokeLinecap="butt"
          />
          <path
            d="M 16 84 A 64 64 0 0 1 144 84"
            fill="none"
            stroke={STROKE_COLORS[level]}
            strokeWidth="10"
            strokeLinecap="butt"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={gaugeStyle}
            className="animate-gauge-fill"
          />
          <text
            x="80"
            y="72"
            textAnchor="middle"
            className="fill-ink font-serif text-3xl font-semibold tabular-nums"
          >
            {safeScore}
          </text>
          <text
            x="80"
            y="90"
            textAnchor="middle"
            className="fill-ink-muted text-[11px] font-medium uppercase tracking-wider"
          >
            / 100
          </text>
        </svg>
        {stamp}
      </div>
    );
  }

  return stamp;
}
