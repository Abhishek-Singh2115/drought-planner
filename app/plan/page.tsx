"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { ActionCard } from "../../components/ActionCard";
import { useApp } from "../../components/AppProvider";
import { CropRecommendation } from "../../components/CropRecommendation";
import { RiskBadge } from "../../components/RiskBadge";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageHeader } from "../../components/ui/PageHeader";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import { calculateWaterBudget } from "../../lib/budget";
import { generateDroughtPlan } from "../../lib/plan";
import { assessDroughtRisk } from "../../lib/risk";

export default function PlanPage() {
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

  return (
    <main className="mx-auto max-w-[1200px] space-y-10 px-4 py-8">
      <PageHeader
        title={t("plan.title")}
        subtitle={t("plan.subtitle")}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="well"
        action={
          <RiskBadge
            level={risk.level}
            label={t(`risk.level.${risk.level}`)}
            score={risk.score}
          />
        }
      />

      <section className="space-y-3">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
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

      <section className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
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
                variant="recommended"
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
            {t("plan.crops_avoid")}
          </h2>
          {plan.cropsToAvoid.length === 0 ? (
            <EmptyState title={t("plan.no_crops_avoid")} />
          ) : (
            <div className="border-b border-rule">
              {plan.cropsToAvoid.map((crop) => (
                <CropRecommendation
                  key={crop.cropId}
                  crop={crop}
                  name={t(crop.nameKey)}
                  reason={t(crop.reasonKey)}
                  needLabel={t(`plan.need.${crop.waterNeedCategory}`)}
                  mmLabel={t("plan.mm_season")}
                  daysLabel={t("unit.days")}
                  variant="avoid"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
