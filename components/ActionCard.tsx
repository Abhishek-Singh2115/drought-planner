import type { ActionItem, ActionPriority } from "../lib/types";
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

export function ActionCard({
  action,
  title,
  description,
  priorityLabel,
  categoryLabel,
}: ActionCardProps) {
  return (
    <article className="border-t border-rule py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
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
