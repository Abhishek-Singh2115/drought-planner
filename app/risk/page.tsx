"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useApp } from "../../components/AppProvider";
import { RiskBadge } from "../../components/RiskBadge";
import { StatCard } from "../../components/StatCard";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";
import { assessDroughtRisk } from "../../lib/risk";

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

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <PageHeader
        title={t("risk.title")}
        subtitle={`${village.name} · ${village.district}, ${village.state}`}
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

        <div className="space-y-3 md:col-span-2">
          <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
            {t("risk.drivers")}
          </h2>
          <ul className="divide-y divide-rule border-y border-rule">
            {risk.drivers.map((driverKey) => (
              <li key={driverKey} className="py-3 text-base text-ink">
                {t(driverKey)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-[28px] font-semibold leading-[34px] text-ink">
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
