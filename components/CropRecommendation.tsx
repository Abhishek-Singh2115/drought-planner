import type { CropRule, WaterNeedCategory } from "../lib/types";
import { Badge } from "./ui/Badge";

interface CropRecommendationProps {
  crop: CropRule;
  name: string;
  reason: string;
  needLabel: string;
  mmLabel: string;
  daysLabel: string;
  variant?: "recommended" | "avoid";
}

const NEED_TONE: Record<WaterNeedCategory, "low" | "medium" | "high"> = {
  low: "low",
  medium: "medium",
  high: "high",
};

export function CropRecommendation({
  crop,
  name,
  reason,
  needLabel,
  mmLabel,
  daysLabel,
  variant = "recommended",
}: CropRecommendationProps) {
  return (
    <article className="border-t border-rule py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          className={`text-lg font-semibold ${
            variant === "avoid" ? "text-risk-high" : "text-ink"
          }`}
        >
          {name}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={NEED_TONE[crop.waterNeedCategory]}>{needLabel}</Badge>
          <span className="text-xs font-medium tabular-nums text-ink-muted">
            {crop.waterMmPerSeason} {mmLabel} · {crop.seasonLengthDays}{" "}
            {daysLabel}
          </span>
        </div>
      </div>
      <p className="mt-1.5 text-sm text-ink-muted">{reason}</p>
    </article>
  );
}
