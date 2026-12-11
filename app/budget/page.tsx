"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useApp } from "../../components/AppProvider";
import { BudgetChart } from "../../components/BudgetChart";
import { StatCard } from "../../components/StatCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";

function formatMl(liters: number): string {
  return (liters / 1_000_000).toFixed(2);
}

export default function BudgetPage() {
  const router = useRouter();
  const { hydrated, session, village, t } = useApp();

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  const budget = useMemo(() => calculateWaterBudget(village), [village]);

  if (!hydrated || !session) {
    return <DashboardSkeleton />;
  }

  const mlUnit = t("unit.million_liters");
  const isSurplus = budget.balanceLiters >= 0;

  return (
    <main className="mx-auto max-w-[1200px] space-y-10 px-4 py-8">
      <PageHeader
        title={t("budget.title")}
        subtitle={t("budget.subtitle")}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="well"
      />

      <section className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label={t("dashboard.balance")}
          value={formatMl(budget.balanceLiters)}
          unit={mlUnit}
          subtext={isSurplus ? t("budget.surplus") : t("budget.deficit")}
          tone={isSurplus ? "positive" : "danger"}
        />
        <StatCard
          label={t("budget.supply")}
          value={formatMl(budget.totalSupplyLiters)}
          unit={mlUnit}
          tone="positive"
        />
        <StatCard
          label={t("budget.demand")}
          value={formatMl(budget.totalDemandLiters)}
          unit={mlUnit}
        />
        <StatCard
          label={t("budget.ratio")}
          value={budget.supplyToDemandRatio.toFixed(2)}
          tone={budget.supplyToDemandRatio >= 1 ? "positive" : "warning"}
        />
        <StatCard
          label={t("budget.per_capita")}
          value={Math.round(budget.perCapitaDailyLiters)}
          unit={t("unit.liters")}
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

      <section className="space-y-4">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
          {t("budget.sector_breakdown")}
        </h2>
        <BudgetChart
          budget={budget}
          labels={{
            supply: t("budget.supply"),
            demand: t("budget.demand"),
            domestic: t("budget.domestic"),
            livestock: t("budget.livestock"),
            agriculture: t("budget.agriculture"),
            unitMl: mlUnit,
          }}
        />
      </section>
    </main>
  );
}
