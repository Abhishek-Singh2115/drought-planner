import { Droplets, Landmark, ShieldCheck, Sprout } from "lucide-react";
import type { ActionCategory, ActionItem, ActionPriority } from "../lib/types";
import { Badge } from "./ui/Badge";

interface ActionCardProps {
  action: ActionItem;
  title: string;
  description: string;
  priorityLabel: string;
  categoryLabel: string;
}

const PRIORITY_TONE: Record<ActionPriority, "high" | "medium" | "well"> = {
  immediate: "high",
  short_term: "medium",
  seasonal: "well",
};

const PRIORITY_BORDER: Record<ActionPriority, string> = {
  immediate: "border-l-risk-high",
  short_term: "border-l-risk-medium",
  seasonal: "border-l-well",
};

function CategoryIcon({ category }: { category: ActionCategory }) {
  const cls = "h-4 w-4 shrink-0 text-ink-muted";
  switch (category) {
    case "supply":
      return <Droplets className={cls} aria-hidden="true" />;
    case "agriculture":
      return <Sprout className={cls} aria-hidden="true" />;
    case "conservation":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case "governance":
      return <Landmark className={cls} aria-hidden="true" />;
  }
}

export function ActionCard({
  action,
  title,
  description,
  priorityLabel,
  categoryLabel,
}: ActionCardProps) {
  return (
    <article
      className={`border-t border-l-4 border-rule py-4 pl-4 ${PRIORITY_BORDER[action.priority]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CategoryIcon category={action.category} />
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={PRIORITY_TONE[action.priority]}>{priorityLabel}</Badge>
          <Badge tone="neutral">{categoryLabel}</Badge>
        </div>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
    </article>
  );
}
