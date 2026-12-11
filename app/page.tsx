"use client";

import { Droplets } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useApp } from "../components/AppProvider";
import { RiskBadge } from "../components/RiskBadge";
import { Button } from "../components/ui/Button";
import { calculateWaterBudget } from "../lib/budget";
import { assessDroughtRisk } from "../lib/risk";
import { getDemoVillage } from "../lib/storage";

export default function LandingPage() {
  const router = useRouter();
  const { session, loadDemoSession, t } = useApp();

  const demoPreview = useMemo(() => {
    const demo = getDemoVillage();
    const budget = calculateWaterBudget(demo);
    const risk = assessDroughtRisk(demo, budget);
    return {
      village: demo,
      daysOfSupply: Math.round(budget.daysOfSupply),
      risk,
    };
  }, []);

  const handleStartDemo = () => {
    loadDemoSession();
    router.push("/dashboard");
  };

  const steps = [
    { title: t("landing.step_1_title"), desc: t("landing.step_1_desc") },
    { title: t("landing.step_2_title"), desc: t("landing.step_2_desc") },
    { title: t("landing.step_3_title"), desc: t("landing.step_3_desc") },
    { title: t("landing.step_4_title"), desc: t("landing.step_4_desc") },
  ];

  return (
    <main className="mx-auto max-w-[1200px] space-y-16 px-4 py-10 sm:py-16">
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-6 lg:col-span-7">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[48px] sm:leading-[1.12]">
            {t("landing.headline")}
          </h1>
          <p className="max-w-[70ch] text-base text-ink-muted sm:text-lg">
            {t("landing.support")}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button variant="primary" size="lg" onClick={handleStartDemo}>
              {t("landing.cta_demo")}
            </Button>
            <Link
              href={session ? "/dashboard" : "/login"}
              className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-base font-semibold text-clay underline underline-offset-4 transition-colors duration-150 hover:text-clay-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-clay"
            >
              {session ? t("nav.dashboard") : t("landing.cta_login")}
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between overflow-hidden rounded-[8px] border border-rule bg-well text-white lg:col-span-5">
          <div className="flex flex-1 items-center justify-center p-8">
            <Droplets
              className="h-16 w-16 text-white/80"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <div className="space-y-2 bg-ink/90 px-5 py-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-white/80">
              {t("landing.demo_caption")}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-serif text-2xl font-bold tabular-nums">
                {demoPreview.daysOfSupply} {t("unit.days")}
              </p>
              <RiskBadge
                level={demoPreview.risk.level}
                label={t(`risk.level.${demoPreview.risk.level}`)}
                score={demoPreview.risk.score}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-ink sm:text-[32px]">
          {t("landing.how_title")}
        </h2>
        <ol className="grid grid-cols-1 divide-y divide-rule border-y border-rule md:grid-cols-4 md:divide-x md:divide-y-0">
          {steps.map((step) => (
            <li key={step.title} className="space-y-1.5 py-5 md:px-5 md:first:pl-0 md:last:pr-0">
              <h3 className="text-base font-bold text-ink">{step.title}</h3>
              <p className="max-w-[70ch] text-sm text-ink-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-ink sm:text-[32px]">
          {t("landing.norms_title")}
        </h2>
        <div className="grid grid-cols-1 gap-8 border-t border-rule pt-6 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-ink">
              {t("landing.norm_jjm_title")}
            </h3>
            <p className="max-w-[70ch] text-sm text-ink-muted sm:text-base">
              {t("landing.norm_jjm_desc")}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-ink">
              {t("landing.norm_imd_title")}
            </h3>
            <p className="max-w-[70ch] text-sm text-ink-muted sm:text-base">
              {t("landing.norm_imd_desc")}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
