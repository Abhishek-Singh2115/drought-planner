"use client";

import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "../../components/AppProvider";
import { SourceForm } from "../../components/SourceForm";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { Input } from "../../components/ui/Input";
import { PageHeader } from "../../components/ui/PageHeader";
import { Select } from "../../components/ui/Select";
import { DashboardSkeleton } from "../../components/ui/Skeleton";
import rulesData from "../../data/rules.json";
import { IRRIGATION_METHODS } from "../../lib/constants";
import { getDemoVillage } from "../../lib/storage";
import type {
  CropPlot,
  IrrigationMethod,
  RulesConfig,
  VillageProfile,
  WaterSource,
} from "../../lib/types";
import { validateCropPlot, validateVillageProfile } from "../../lib/validation";

const rules = rulesData as RulesConfig;

export default function SourcesPage() {
  const router = useRouter();
  const { hydrated, session, village, updateVillage, t } = useApp();
  const [editingSource, setEditingSource] = useState<WaterSource | null>(null);

  const [name, setName] = useState(village.name);
  const [district, setDistrict] = useState(village.district);
  const [stateName, setStateName] = useState(village.state);
  const [population, setPopulation] = useState(String(village.population));
  const [households, setHouseholds] = useState(String(village.households));
  const [horizonDays, setHorizonDays] = useState(
    String(village.planningHorizonDays)
  );
  const [recentRain, setRecentRain] = useState(String(village.recentRainfallMm));
  const [normalRain, setNormalRain] = useState(String(village.normalRainfallMm));
  const [cattle, setCattle] = useState(String(village.livestock.cattle));
  const [buffalo, setBuffalo] = useState(String(village.livestock.buffalo));
  const [goatSheep, setGoatSheep] = useState(
    String(village.livestock.goatSheep)
  );

  const [newCropId, setNewCropId] = useState(
    rules.crops[0]?.cropId ?? "pearl_millet"
  );
  const [newCropArea, setNewCropArea] = useState("2");
  const [newCropMethod, setNewCropMethod] =
    useState<IrrigationMethod>("drip");
  const [cropErrors, setCropErrors] = useState<string[]>([]);
  const [villageErrors, setVillageErrors] = useState<string[]>([]);
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    if (hydrated && !session) {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  useEffect(() => {
    queueMicrotask(() => {
      setName(village.name);
      setDistrict(village.district);
      setStateName(village.state);
      setPopulation(String(village.population));
      setHouseholds(String(village.households));
      setHorizonDays(String(village.planningHorizonDays));
      setRecentRain(String(village.recentRainfallMm));
      setNormalRain(String(village.normalRainfallMm));
      setCattle(String(village.livestock.cattle));
      setBuffalo(String(village.livestock.buffalo));
      setGoatSheep(String(village.livestock.goatSheep));
    });
  }, [village]);

  if (!hydrated || !session) {
    return <DashboardSkeleton />;
  }

  const handleSaveSource = (source: WaterSource) => {
    const exists = village.sources.some((s) => s.id === source.id);
    const nextSources = exists
      ? village.sources.map((s) => (s.id === source.id ? source : s))
      : [...village.sources, source];
    updateVillage({ ...village, sources: nextSources });
    setEditingSource(null);
  };

  const handleToggleFunctional = (id: string) => {
    const nextSources = village.sources.map((s) =>
      s.id === id ? { ...s, isFunctional: !s.isFunctional } : s
    );
    updateVillage({ ...village, sources: nextSources });
  };

  const handleDeleteSource = (id: string) => {
    const nextSources = village.sources.filter((s) => s.id !== id);
    updateVillage({ ...village, sources: nextSources });
    if (editingSource?.id === id) {
      setEditingSource(null);
    }
  };

  const handleAddCrop = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const plot: CropPlot = {
      id: `crop-${Date.now()}`,
      cropId: newCropId,
      areaHectares: Number(newCropArea),
      irrigationMethod: newCropMethod,
    };
    const res = validateCropPlot(plot, rules);
    if (!res.valid) {
      setCropErrors(res.errors);
      return;
    }
    setCropErrors([]);
    updateVillage({ ...village, crops: [...village.crops, plot] });
    setNewCropArea("2");
  };

  const handleDeleteCrop = (id: string) => {
    updateVillage({
      ...village,
      crops: village.crops.filter((c) => c.id !== id),
    });
  };

  const handleSaveVillage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate: VillageProfile = {
      ...village,
      name: name.trim(),
      district: district.trim(),
      state: stateName.trim(),
      population: Number(population),
      households: Number(households),
      planningHorizonDays: Number(horizonDays),
      recentRainfallMm: Number(recentRain),
      normalRainfallMm: Number(normalRain),
      livestock: {
        cattle: Number(cattle),
        buffalo: Number(buffalo),
        goatSheep: Number(goatSheep),
      },
    };
    const res = validateVillageProfile(candidate, rules);
    if (!res.valid) {
      setVillageErrors(res.errors);
      setSavedMessage(false);
      return;
    }
    setVillageErrors([]);
    updateVillage(candidate);
    setSavedMessage(true);
  };

  const handleResetDemo = () => {
    const demo = getDemoVillage();
    updateVillage(demo);
    setEditingSource(null);
    setVillageErrors([]);
    setSavedMessage(false);
  };

  return (
    <main className="mx-auto max-w-[1200px] space-y-10 px-4 py-8">
      <PageHeader
        title={t("sources.title")}
        subtitle={t("sources.subtitle")}
        breadcrumbHomeLabel={t("nav.home")}
        breadcrumbHomeHref="/"
        bandTone="well"
        action={
          <Button variant="secondary" size="sm" onClick={handleResetDemo}>
            {t("sources.reset_demo")}
          </Button>
        }
      />

      <section className="space-y-5">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
          {t("nav.sources")}
        </h2>
        <SourceForm
          key={editingSource?.id ?? "new"}
          initialSource={editingSource}
          onSave={handleSaveSource}
          onCancel={editingSource ? () => setEditingSource(null) : undefined}
        />

        {village.sources.length === 0 ? (
          <EmptyState
            title={t("sources.empty")}
            description={t("sources.empty_help")}
            action={
              <Button variant="secondary" size="sm" onClick={handleResetDemo}>
                {t("sources.reset_demo")}
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-rule border-y border-rule">
            {village.sources.map((src) => {
              const fillPct =
                src.capacityLiters > 0
                  ? Math.min(
                      100,
                      Math.max(
                        0,
                        Math.round(
                          (src.currentStorageLiters / src.capacityLiters) * 100
                        )
                      )
                    )
                  : 0;
              return (
                <div
                  key={src.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-ink">
                        {src.name}
                      </h3>
                      <Badge tone={src.isFunctional ? "low" : "high"}>
                        {src.isFunctional
                          ? t("sources.functional")
                          : t("sources.non_functional")}
                      </Badge>
                      <Badge tone="neutral">
                        {t(`source.type.${src.type}`)}
                      </Badge>
                    </div>
                    <p className="text-xs tabular-nums text-ink-muted">
                      {t("sources.current")}:{" "}
                      {src.currentStorageLiters.toLocaleString()} /{" "}
                      {src.capacityLiters.toLocaleString()} {t("unit.liters")} ·{" "}
                      {t("sources.recharge")}:{" "}
                      {src.dailyRechargeLiters.toLocaleString()}
                    </p>
                    <div className="max-w-sm space-y-1 pt-0.5">
                      <div className="flex justify-between text-[11px] font-medium text-ink-muted">
                        <span>{t("sources.storage_fill")}</span>
                        <span className="tabular-nums">{fillPct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-[2px] bg-paper-alt">
                        <div
                          className={`h-full ${
                            src.isFunctional ? "bg-well" : "bg-risk-high"
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleToggleFunctional(src.id)}
                    >
                      {src.isFunctional
                        ? t("sources.non_functional")
                        : t("sources.functional")}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditingSource(src)}
                    >
                      {t("sources.edit")}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteSource(src.id)}
                    >
                      {t("sources.delete")}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-5 pt-4">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
          {t("sources.village_details")}
        </h2>

        <form
          onSubmit={handleSaveVillage}
          className="space-y-6 rounded-[8px] border border-rule bg-surface p-6"
          noValidate
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              id="v-name"
              label={t("sources.village_name")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              id="v-district"
              label={t("sources.district")}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
            <Input
              id="v-state"
              label={t("sources.state")}
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
            />
            <Input
              id="v-pop"
              type="number"
              min={0}
              label={t("dashboard.population")}
              value={population}
              onChange={(e) => setPopulation(e.target.value)}
            />
            <Input
              id="v-households"
              type="number"
              min={0}
              label={t("sources.households")}
              value={households}
              onChange={(e) => setHouseholds(e.target.value)}
            />
            <Input
              id="v-horizon"
              type="number"
              min={1}
              label={t("sources.horizon_days")}
              value={horizonDays}
              onChange={(e) => setHorizonDays(e.target.value)}
            />
            <Input
              id="v-rain-recent"
              type="number"
              min={0}
              step="any"
              label={t("sources.recent_rainfall")}
              value={recentRain}
              onChange={(e) => setRecentRain(e.target.value)}
            />
            <Input
              id="v-rain-normal"
              type="number"
              min={0}
              step="any"
              label={t("sources.normal_rainfall")}
              value={normalRain}
              onChange={(e) => setNormalRain(e.target.value)}
            />
          </div>

          <div className="space-y-3 border-t border-rule pt-5">
            <h3 className="text-lg font-semibold text-ink">
              {t("sources.livestock")}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                id="v-cattle"
                type="number"
                min={0}
                label={t("sources.cattle")}
                value={cattle}
                onChange={(e) => setCattle(e.target.value)}
              />
              <Input
                id="v-buffalo"
                type="number"
                min={0}
                label={t("sources.buffalo")}
                value={buffalo}
                onChange={(e) => setBuffalo(e.target.value)}
              />
              <Input
                id="v-goats"
                type="number"
                min={0}
                label={t("sources.goat_sheep")}
                value={goatSheep}
                onChange={(e) => setGoatSheep(e.target.value)}
              />
            </div>
          </div>

          {villageErrors.length > 0 ? (
            <ul
              role="alert"
              className="space-y-1.5 rounded-[6px] border border-risk-high/40 bg-risk-high-bg px-3 py-2.5 text-xs font-medium text-risk-high"
            >
              {villageErrors.map((errKey) => (
                <li key={errKey} className="flex items-center gap-2">
                  <AlertCircle
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{t(errKey)}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary">
              {t("sources.save_village")}
            </Button>
            {savedMessage ? (
              <span className="text-sm font-medium text-well">
                {t("sources.saved")}
              </span>
            ) : null}
          </div>
        </form>
      </section>

      <section className="space-y-5 pt-4">
        <h2 className="sticky top-[69px] z-20 border-b border-rule bg-paper py-2 text-2xl font-bold text-ink">
          {t("sources.crops")}
        </h2>

        <form
          onSubmit={handleAddCrop}
          className="grid grid-cols-1 items-end gap-4 rounded-[8px] border border-rule bg-surface p-6 sm:grid-cols-2 lg:grid-cols-4"
          noValidate
        >
          <Select
            id="crop-select"
            label={t("sources.crop_name")}
            value={newCropId}
            onChange={(e) => setNewCropId(e.target.value)}
          >
            {rules.crops.map((crop) => (
              <option key={crop.cropId} value={crop.cropId}>
                {t(crop.nameKey)}
              </option>
            ))}
          </Select>

          <Input
            id="crop-area"
            type="number"
            min={0.1}
            step="any"
            label={t("sources.area_ha")}
            value={newCropArea}
            onChange={(e) => setNewCropArea(e.target.value)}
          />

          <Select
            id="crop-method"
            label={t("sources.irrigation_method")}
            value={newCropMethod}
            onChange={(e) =>
              setNewCropMethod(e.target.value as IrrigationMethod)
            }
          >
            {IRRIGATION_METHODS.map((method) => (
              <option key={method} value={method}>
                {t(`irrigation.${method}`)}
              </option>
            ))}
          </Select>

          <Button type="submit" variant="primary">
            {t("sources.add_crop")}
          </Button>

          {cropErrors.length > 0 ? (
            <ul
              role="alert"
              className="space-y-1.5 rounded-[6px] border border-risk-high/40 bg-risk-high-bg px-3 py-2.5 text-xs font-medium text-risk-high sm:col-span-2 lg:col-span-4"
            >
              {cropErrors.map((errKey) => (
                <li key={errKey} className="flex items-center gap-2">
                  <AlertCircle
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{t(errKey)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </form>

        {village.crops.length === 0 ? (
          <EmptyState
            title={t("sources.crops_empty")}
            description={t("sources.crops_empty_help")}
            action={
              <Button variant="secondary" size="sm" onClick={handleResetDemo}>
                {t("sources.reset_demo")}
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-rule border-y border-rule">
            {village.crops.map((plot) => (
              <div
                key={plot.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-ink">
                    {t(`crop.${plot.cropId}.name`)}
                  </span>
                  <span className="text-sm tabular-nums text-ink-muted">
                    {plot.areaHectares} {t("unit.hectares")}
                  </span>
                  <Badge tone="neutral">
                    {t(`irrigation.${plot.irrigationMethod}`)}
                  </Badge>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteCrop(plot.id)}
                >
                  {t("sources.delete")}
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
