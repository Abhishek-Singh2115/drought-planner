"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useApp } from "../../components/AppProvider";
import { RiskBadge } from "../../components/RiskBadge";
import { StatCard } from "../../components/StatCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";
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

  if (!hydrated || !session) {
    return <DashboardSkeleton />;
  }

  const mlUnit = t("unit.million_liters");
  const isSurplus = budget.balanceLiters >= 0;
  const maxVolume = Math.max(
    budget.totalSupplyLiters,
    budget.totalDemandLiters,
    1
  );
  const supplyPct = Math.round((budget.totalSupplyLiters / maxVolume) * 100);
  const demandPct = Math.round((budget.totalDemandLiters / maxVolume) * 100);

  const quickLinks = [
    {
      href: "/sources",
      title: t("nav.sources"),
      desc: t("dashboard.quick_sources_desc"),
    },
    {
      href: "/budget",
      title: t("nav.budget"),
      desc: t("dashboard.quick_budget_desc"),
    },
    {
      href: "/risk",
      title: t("nav.risk"),
      desc: t("dashboard.quick_risk_desc"),
    },
    {
      href: "/plan",
      title: t("nav.plan"),
      desc: t("dashboard.quick_plan_desc"),
    },
    {
      href: "/report",
      title: t("nav.report"),
      desc: t("dashboard.quick_report_desc"),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <PageHeader
        title={`${t("dashboard.greeting")}, ${session.username} — ${village.name}`}
        subtitle={`${t("dashboard.location")}: ${village.district}, ${village.state} · ${t("dashboard.horizon")}: ${village.planningHorizonDays} ${t("unit.days")}`}
      />

      <section
        aria-label={t("dashboard.risk_overview")}
        className="grid grid-cols-1 items-center gap-8 border-b border-rule pb-8 md:grid-cols-3"
      >
        <div className="space-y-5 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-ink">
              {t("dashboard.risk_overview")}
            </h2>
            <RiskBadge
              level={risk.level}
              label={t(`risk.level.${risk.level}`)}
            />
          </div>

          <div className="space-y-3 border-t border-rule pt-4">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <span>{t("dashboard.supply_vs_demand")}</span>
              <span className="tabular-nums">
                {formatMillionLiters(budget.totalSupplyLiters)} /{" "}
                {formatMillionLiters(budget.totalDemandLiters)} {mlUnit}
              </span>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-sm text-ink">
                  <span>{t("budget.supply")}</span>
                  <span className="font-semibold tabular-nums text-well">
                    {formatMillionLiters(budget.totalSupplyLiters)} {mlUnit}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-[2px] bg-paper-alt">
                  <div
                    className="h-full bg-well"
                    style={{ width: `${supplyPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-sm text-ink">
                  <span>{t("budget.demand")}</span>
                  <span className="font-semibold tabular-nums text-clay">
                    {formatMillionLiters(budget.totalDemandLiters)} {mlUnit}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-[2px] bg-paper-alt">
                  <div
                    className="h-full bg-clay"
                    style={{ width: `${demandPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center border-t border-rule pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <RiskBadge
            variant="gauge"
            level={risk.level}
            label={t(`risk.level.${risk.level}`)}
            score={risk.score}
          />
        </div>
      </section>

      <section
        aria-label={t("dashboard.title")}
        className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <StatCard
          label={t("dashboard.population")}
          value={village.population.toLocaleString()}
        />
        <StatCard
          label={t("dashboard.total_supply")}
          value={formatMillionLiters(budget.totalSupplyLiters)}
          unit={mlUnit}
          tone="positive"
        />
        <StatCard
          label={t("dashboard.total_demand")}
          value={formatMillionLiters(budget.totalDemandLiters)}
          unit={mlUnit}
        />
        <StatCard
          label={t("dashboard.balance")}
          value={formatMillionLiters(budget.balanceLiters)}
          unit={mlUnit}
          subtext={isSurplus ? t("budget.surplus") : t("budget.deficit")}
          tone={isSurplus ? "positive" : "danger"}
        />
        <StatCard
          label={t("dashboard.days_of_supply")}
          value={Math.round(budget.daysOfSupply)}
          unit={t("unit.days")}
          tone={
            budget.daysOfSupply < village.planningHorizonDays
              ? "warning"
              : "positive"
          }
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-ink">
          {t("dashboard.quick_links")}
        </h2>
        <div className="divide-y divide-rule border-y border-rule">
          {quickLinks.map(({ href, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-paper-alt/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
            >
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-ink group-hover:text-clay">
                  {title}
                </h3>
                <p className="text-sm text-ink-muted">{desc}</p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-clay"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
