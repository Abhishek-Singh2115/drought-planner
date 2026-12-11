"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useApp } from "../../components/AppProvider";
import { RiskBadge } from "../../components/RiskBadge";
import { StatCard } from "../../components/StatCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import rulesData from "../../data/rules.json";
import { calculateWaterBudget } from "../../lib/budget";
import { assessDroughtRisk } from "../../lib/risk";
import type { RulesConfig } from "../../lib/types";

const rules = rulesData as RulesConfig;

export default function RiskPage() {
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

  const rMed = rules.risk.medium.maxSupplyRatio;
  const supplyContribution = Math.round(
    rules.risk.weights.supplyDeficit *
      Math.min(1, Math.max(0, (rMed - risk.supplyDemandRatio) / rMed)) *
      100
  );
  const rainfallContribution = Math.round(
    rules.risk.weights.rainfallDeficit *
      Math.min(100, Math.max(0, risk.rainfallDeficitPercent))
  );
  const sourceContribution = Math.round(
    rules.risk.weights.sourceFailure *
      Math.min(1, Math.max(0, 1 - risk.functionalSourceRatio)) *
      100
  );

  return (
    <main className="mx-auto max-w-[1200px] space-y-10 px-4 py-8">
      <PageHeader
        title={t("risk.title")}
        subtitle={t("risk.subtitle")}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="clay"
      />

      <section className="grid grid-cols-1 items-center gap-8 border-b border-rule pb-8 md:grid-cols-3">
        <div className="flex justify-center md:justify-start">
          <RiskBadge
            variant="gauge"
            level={risk.level}
            label={t(`risk.level.${risk.level}`)}
            score={risk.score}
          />
        </div>

        <div className="space-y-4 md:col-span-2">
          <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
            {t("risk.drivers")}
          </h2>
          <ul className="divide-y divide-rule border-y border-rule">
            {risk.drivers.map((driverKey) => (
              <li key={driverKey} className="py-3 text-base text-ink">
                {t(driverKey)}
              </li>
            ))}
          </ul>

          <div className="space-y-2 pt-2">
            <div className="flex items-baseline justify-between text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <span>{t("risk.score_breakdown")}</span>
              <span className="tabular-nums">{risk.score} / 100</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-[2px] border border-rule bg-paper-alt">
              {supplyContribution > 0 ? (
                <div
                  className="h-full bg-clay"
                  style={{ width: `${supplyContribution}%` }}
                  title={`${t("risk.weight_supply")}: ${supplyContribution}`}
                />
              ) : null}
              {rainfallContribution > 0 ? (
                <div
                  className="h-full bg-saffron"
                  style={{ width: `${rainfallContribution}%` }}
                  title={`${t("risk.weight_rainfall")}: ${rainfallContribution}`}
                />
              ) : null}
              {sourceContribution > 0 ? (
                <div
                  className="h-full bg-ink"
                  style={{ width: `${sourceContribution}%` }}
                  title={`${t("risk.weight_source")}: ${sourceContribution}`}
                />
              ) : null}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-clay" />
                <span>{t("risk.weight_supply")}:</span>
                <strong className="tabular-nums text-ink">
                  {supplyContribution}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-saffron" />
                <span>{t("risk.weight_rainfall")}:</span>
                <strong className="tabular-nums text-ink">
                  {rainfallContribution}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-ink" />
                <span>{t("risk.weight_source")}:</span>
                <strong className="tabular-nums text-ink">
                  {sourceContribution}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
          {t("risk.indicators")}
        </h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-3">
          <StatCard
            label={t("risk.supply_ratio")}
            value={risk.supplyDemandRatio.toFixed(2)}
            tone={
              risk.supplyDemandRatio < 0.75
                ? "danger"
                : risk.supplyDemandRatio < 1.05
                  ? "warning"
                  : "positive"
            }
          />
          <StatCard
            label={t("risk.rainfall_deficit")}
            value={`${risk.rainfallDeficitPercent.toFixed(1)}%`}
            tone={
              risk.rainfallDeficitPercent >= 40
                ? "danger"
                : risk.rainfallDeficitPercent >= 20
                  ? "warning"
                  : "positive"
            }
          />
          <StatCard
            label={t("risk.functional_sources")}
            value={`${Math.round(risk.functionalSourceRatio * 100)}%`}
            tone={
              risk.functionalSourceRatio < 0.5
                ? "danger"
                : risk.functionalSourceRatio < 0.8
                  ? "warning"
                  : "positive"
            }
          />
        </div>
      </section>
    </main>
  );
}
