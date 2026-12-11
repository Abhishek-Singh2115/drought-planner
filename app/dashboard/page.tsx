"use client";

import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useApp } from "../../components/AppProvider";
import { RiskBadge } from "../../components/RiskBadge";
import { Badge } from "../../components/ui/Badge";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";
import { generateDroughtPlan } from "../../lib/plan";
import { assessDroughtRisk } from "../../lib/risk";

function formatMillionLiters(liters: number): string {
  return (liters / 1_000_000).toFixed(2);
}

export default function DashboardPage() {
  const router = useRouter();
  const { hydrated, session, village, t } = useApp();

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  const budget = useMemo(() => calculateWaterBudget(village), [village]);
  const risk = useMemo(
    () => assessDroughtRisk(village, budget),
    [village, budget]
  );
  const plan = useMemo(() => generateDroughtPlan(risk.level), [risk.level]);

  if (!hydrated || !session) {
    return <DashboardSkeleton />;
  }

  const mlUnit = t("unit.million_liters");
  const maxVolume = Math.max(
    budget.totalSupplyLiters,
    budget.totalDemandLiters,
    1
  );
  const supplyPct = Math.round((budget.totalSupplyLiters / maxVolume) * 100);
  const demandPct = Math.round((budget.totalDemandLiters / maxVolume) * 100);

  const hasSources = village.sources.length > 0;
  const hasBudget = budget.totalDemandLiters > 0;
  const hasPlan = plan.actions.length > 0;
  const hasReport = hasSources && village.crops.length > 0;

  const workflowLinks = [
    {
      num: "01",
      href: "/sources",
      title: t("nav.sources"),
      desc: t("dashboard.quick_sources_desc"),
      done: hasSources,
    },
    {
      num: "02",
      href: "/budget",
      title: t("nav.budget"),
      desc: t("dashboard.quick_budget_desc"),
      done: hasBudget,
    },
    {
      num: "03",
      href: "/risk",
      title: t("nav.risk"),
      desc: t("dashboard.quick_risk_desc"),
      done: hasSources,
    },
    {
      num: "04",
      href: "/plan",
      title: t("nav.plan"),
      desc: t("dashboard.quick_plan_desc"),
      done: hasPlan,
    },
    {
      num: "05",
      href: "/report",
      title: t("nav.report"),
      desc: t("dashboard.quick_report_desc"),
      done: hasReport,
    },
  ];

  return (
    <main className="mx-auto max-w-[1200px] space-y-12 px-4 py-8">
      <PageHeader
        title={`${t("dashboard.greeting")}, ${session.username} — ${village.name}`}
        subtitle={`${t("dashboard.location")}: ${village.district}, ${village.state} · ${t("dashboard.horizon")}: ${village.planningHorizonDays} ${t("unit.days")}`}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="well"
      />

      <section
        aria-label={t("dashboard.risk_overview")}
        className="grid grid-cols-1 items-center gap-8 border-b border-rule pb-8 lg:grid-cols-12"
      >
        <div className="space-y-3 lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {t("dashboard.days_of_supply")}
          </p>
          <p className="font-serif text-5xl font-bold leading-none tracking-tight tabular-nums text-ink sm:text-[56px]">
            {Math.round(budget.daysOfSupply)}{" "}
            <span className="font-sans text-lg font-medium text-ink-muted">
              {t("unit.days")}
            </span>
          </p>
          <p className="text-sm tabular-nums text-ink-muted">
            {t("dashboard.population")}: {village.population.toLocaleString()}
          </p>
        </div>

        <div className="flex flex-col items-start lg:col-span-3 lg:items-center">
          <RiskBadge
            variant="gauge"
            level={risk.level}
            label={t(`risk.level.${risk.level}`)}
            score={risk.score}
          />
        </div>

        <div className="space-y-3 rounded-[8px] border border-rule bg-surface p-5 lg:col-span-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <span>{t("dashboard.supply_vs_demand")}</span>
            <span className="tabular-nums">
              {formatMillionLiters(budget.totalSupplyLiters)} /{" "}
              {formatMillionLiters(budget.totalDemandLiters)} {mlUnit}
            </span>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-ink">
                <span>{t("budget.supply")}</span>
                <span className="font-semibold tabular-nums text-well">
                  {formatMillionLiters(budget.totalSupplyLiters)} {mlUnit}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-[4px] bg-paper-alt">
                <div
                  className="h-full bg-well"
                  style={{ width: `${supplyPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-ink">
                <span>{t("budget.demand")}</span>
                <span className="font-semibold tabular-nums text-clay">
                  {formatMillionLiters(budget.totalDemandLiters)} {mlUnit}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-[4px] bg-paper-alt">
                <div
                  className="h-full bg-clay"
                  style={{ width: `${demandPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-ink">
          {t("dashboard.quick_links")}
        </h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {workflowLinks.map(({ num, href, title, desc, done }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex min-h-[56px] flex-wrap items-center justify-between gap-4 py-4 transition-colors duration-150 hover:bg-paper-alt/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <span className="font-serif text-lg font-bold tabular-nums text-ink-muted">
                    {num}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-ink group-hover:text-clay">
                      {title}
                    </h3>
                    <p className="max-w-[70ch] text-sm text-ink-muted">{desc}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <Badge tone={done ? "low" : "neutral"}>
                    {done ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {done
                        ? t("dashboard.status_done")
                        : t("dashboard.status_not_started")}
                    </span>
                  </Badge>
                  <ArrowRight
                    className="h-4 w-4 text-ink-muted group-hover:text-clay"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
