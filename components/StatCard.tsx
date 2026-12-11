interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  tone?: "default" | "positive" | "warning" | "danger";
}

const FIGURE_TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-ink",
  positive: "text-well",
  warning: "text-risk-medium",
  danger: "text-risk-high",
};

export function StatCard({
  label,
  value,
  unit,
  subtext,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="border-t border-rule pt-3.5 pb-2">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
        {label}
      </p>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span
          className={`font-serif text-3xl font-semibold leading-tight tracking-tight tabular-nums ${FIGURE_TONE[tone]}`}
        >
          {value}
        </span>
        {unit ? (
          <span className="text-xs font-medium text-ink-muted">{unit}</span>
        ) : null}
      </div>
      {subtext ? (
        <p className="mt-1 text-xs text-ink-muted">{subtext}</p>
      ) : null}
    </div>
  );
}
