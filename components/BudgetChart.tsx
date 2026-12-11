import type { BudgetBreakdown } from "../lib/types";

interface BudgetChartProps {
  budget: BudgetBreakdown;
  labels: {
    supply: string;
    demand: string;
    domestic: string;
    livestock: string;
    agriculture: string;
    unitMl: string;
  };
}

function formatMl(liters: number): string {
  return (liters / 1_000_000).toFixed(2);
}

export function BudgetChart({ budget, labels }: BudgetChartProps) {
  const maxVal = Math.max(
    budget.totalSupplyLiters,
    budget.totalDemandLiters,
    1
  );

  const rows = [
    {
      key: "supply",
      label: labels.supply,
      value: budget.totalSupplyLiters,
      barClass: "bg-well",
      textClass: "text-well",
    },
    {
      key: "demand",
      label: labels.demand,
      value: budget.totalDemandLiters,
      barClass: "bg-clay",
      textClass: "text-clay",
    },
    {
      key: "domestic",
      label: labels.domestic,
      value: budget.domesticDemandLiters,
      barClass: "bg-ink/70",
      textClass: "text-ink",
    },
    {
      key: "livestock",
      label: labels.livestock,
      value: budget.livestockDemandLiters,
      barClass: "bg-saffron",
      textClass: "text-ink",
    },
    {
      key: "agriculture",
      label: labels.agriculture,
      value: budget.agriculturalDemandLiters,
      barClass: "bg-clay/70",
      textClass: "text-ink",
    },
  ];

  return (
    <div className="divide-y divide-rule border-y border-rule">
      {rows.map((row) => {
        const pct = Math.min(100, Math.round((row.value / maxVal) * 100));
        return (
          <div key={row.key} className="space-y-1.5 py-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-medium text-ink">{row.label}</span>
              <span
                className={`font-serif text-lg font-semibold tabular-nums ${row.textClass}`}
              >
                {formatMl(row.value)}{" "}
                <span className="font-sans text-xs font-normal text-ink-muted">
                  {labels.unitMl}
                </span>
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-[2px] bg-paper-alt">
              <div
                className={`h-full ${row.barClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
