"use client";

import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { ActionCard } from "../../components/ActionCard";
import { useApp } from "../../components/AppProvider";
import { CropRecommendation } from "../../components/CropRecommendation";
import { RiskBadge } from "../../components/RiskBadge";
import { StatCard } from "../../components/StatCard";
import { Button } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";
import { generateDroughtPlan } from "../../lib/plan";
import { assessDroughtRisk } from "../../lib/risk";

function formatMl(liters: number): string {
  return (liters / 1_000_000).toFixed(2);
}

export default function ReportPage() {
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

  return (
    <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8">
      <PageHeader
        title={t("report.title")}
        subtitle={t("report.subtitle")}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="well"
        hideInPrint
        action={
          <Button
            variant="secondary"
            onClick={() => window.print()}
            className="print:hidden"
          >
            <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("report.print")}</span>
          </Button>
        }
      />

      <div className="hidden border-b-2 border-black pb-3 print:block">
        <h1 className="text-2xl font-bold text-black">{t("report.title")}</h1>
        <p className="text-sm text-black">
          {village.name} · {village.district}, {village.state} ·{" "}
          {t("dashboard.horizon")}: {village.planningHorizonDays} {t("unit.days")}
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
          {t("report.village_summary")}
        </h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t("dashboard.population")}
            value={village.population.toLocaleString()}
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
            label={t("dashboard.days_of_supply")}
            value={Math.round(budget.daysOfSupply)}
            unit={t("unit.days")}
          />
        </div>

        <div className="space-y-2 border border-rule bg-paper-alt/40 p-4 print:border-black print:bg-white">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted print:text-black">
            {t("report.supply_vs_demand")}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-ink print:text-black">
                <span>{t("budget.supply")}</span>
                <span className="tabular-nums">
                  {formatMl(budget.totalSupplyLiters)} {mlUnit}
                </span>
              </div>
              <div className="h-2.5 w-full border border-rule bg-paper print:border-black print:bg-white">
                <div
                  className="h-full bg-well print:bg-black"
                  style={{ width: `${supplyPct}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium text-ink print:text-black">
                <span>{t("budget.demand")}</span>
                <span className="tabular-nums">
                  {formatMl(budget.totalDemandLiters)} {mlUnit}
                </span>
              </div>
              <div className="h-2.5 w-full border border-rule bg-paper print:border-black print:bg-white">
                <div
                  className="h-full bg-clay print:bg-neutral-500"
                  style={{ width: `${demandPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3 border-t border-rule pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
            {t("risk.title")}
          </h2>
          <RiskBadge
            level={risk.level}
            label={t(`risk.level.${risk.level}`)}
            score={risk.score}
          />
        </div>
        <ul className="divide-y divide-rule border-y border-rule">
          {risk.drivers.map((driverKey) => (
            <li key={driverKey} className="py-2.5 text-sm text-ink">
              {t(driverKey)}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 border-t border-rule pt-6">
        <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
          {t("report.sources_list")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-xs uppercase tracking-[0.08em] text-ink-muted">
                <th className="py-2 pr-4">{t("sources.name")}</th>
                <th className="py-2 pr-4">{t("sources.type")}</th>
                <th className="py-2 pr-4">{t("sources.current")}</th>
                <th className="py-2 pr-4">{t("sources.capacity")}</th>
                <th className="py-2">{t("sources.functional")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {village.sources.map((src) => (
                <tr key={src.id}>
                  <td className="py-2 pr-4 font-medium text-ink">{src.name}</td>
                  <td className="py-2 pr-4 text-ink-muted">
                    {t(`source.type.${src.type}`)}
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-ink">
                    {src.currentStorageLiters.toLocaleString()}
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-ink">
                    {src.capacityLiters.toLocaleString()}
                  </td>
                  <td className="py-2 text-ink">
                    {src.isFunctional
                      ? t("sources.functional")
                      : t("sources.non_functional")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 border-t border-rule pt-6">
        <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
          {t("plan.actions")}
        </h2>
        <div className="border-b border-rule">
          {plan.actions.map((action) => (
            <ActionCard
              key={action.id}
              action={action}
              title={t(action.titleKey)}
              description={t(action.descriptionKey)}
              priorityLabel={t(`priority.${action.priority}`)}
              categoryLabel={t(`category.${action.category}`)}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-rule pt-6">
        <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
          {t("plan.crops_recommended")}
        </h2>
        <div className="border-b border-rule">
          {plan.recommendedCrops.map((crop) => (
            <CropRecommendation
              key={crop.cropId}
              crop={crop}
              name={t(crop.nameKey)}
              reason={t(crop.reasonKey)}
              needLabel={t(`plan.need.${crop.waterNeedCategory}`)}
              mmLabel={t("plan.mm_season")}
              daysLabel={t("unit.days")}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-rule pt-6 print:border-black">
        <h2 className="text-lg font-semibold text-ink print:text-black">
          {t("report.signoff_title")}
        </h2>
        <div className="grid grid-cols-1 gap-8 pt-6 sm:grid-cols-3">
          <div className="border-t border-ink/60 pt-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted print:border-black print:text-black">
            {t("report.signoff_name")}
          </div>
          <div className="border-t border-ink/60 pt-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted print:border-black print:text-black">
            {t("report.signoff_signature")}
          </div>
          <div className="border-t border-ink/60 pt-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted print:border-black print:text-black">
            {t("report.signoff_date")}
          </div>
        </div>
      </section>

      <p className="border-t border-rule pt-4 text-xs text-ink-muted">
        {t("report.generated_note")}
      </p>
    </main>
  );
}
