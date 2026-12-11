"use client";

import { AlertCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { WATER_SOURCE_TYPES } from "../lib/constants";
import type { WaterSource, WaterSourceType } from "../lib/types";
import { validateWaterSource } from "../lib/validation";
import { useApp } from "./AppProvider";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";

interface SourceFormProps {
  initialSource?: WaterSource | null;
  onSave: (source: WaterSource) => void;
  onCancel?: () => void;
}

export function SourceForm({
  initialSource,
  onSave,
  onCancel,
}: SourceFormProps) {
  const { t } = useApp();
  const [name, setName] = useState(initialSource?.name ?? "");
  const [type, setType] = useState<WaterSourceType>(
    initialSource?.type ?? "pond"
  );
  const [capacityLiters, setCapacityLiters] = useState(
    String(initialSource?.capacityLiters ?? 1000000)
  );
  const [currentStorageLiters, setCurrentStorageLiters] = useState(
    String(initialSource?.currentStorageLiters ?? 500000)
  );
  const [dailyRechargeLiters, setDailyRechargeLiters] = useState(
    String(initialSource?.dailyRechargeLiters ?? 10000)
  );
  const [isFunctional, setIsFunctional] = useState(
    initialSource?.isFunctional ?? true
  );
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate: WaterSource = {
      id: initialSource?.id ?? `src-${Date.now()}`,
      name: name.trim(),
      type,
      capacityLiters: Number(capacityLiters),
      currentStorageLiters: Number(currentStorageLiters),
      dailyRechargeLiters: Number(dailyRechargeLiters),
      isFunctional,
    };

    const result = validateWaterSource(candidate);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    onSave(candidate);

    if (!initialSource) {
      setName("");
      setCapacityLiters("1000000");
      setCurrentStorageLiters("500000");
      setDailyRechargeLiters("10000");
      setIsFunctional(true);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[8px] border border-rule bg-surface p-6"
      noValidate
    >
      <h3 className="text-lg font-semibold text-ink">
        {initialSource ? t("sources.update") : t("sources.add")}
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="source-name"
          type="text"
          label={t("sources.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Select
          id="source-type"
          label={t("sources.type")}
          value={type}
          onChange={(e) => setType(e.target.value as WaterSourceType)}
        >
          {WATER_SOURCE_TYPES.map((sourceType) => (
            <option key={sourceType} value={sourceType}>
              {t(`source.type.${sourceType}`)}
            </option>
          ))}
        </Select>

        <Input
          id="source-capacity"
          type="number"
          min={0}
          step="any"
          label={t("sources.capacity")}
          value={capacityLiters}
          onChange={(e) => setCapacityLiters(e.target.value)}
          required
        />

        <Input
          id="source-current"
          type="number"
          min={0}
          step="any"
          label={t("sources.current")}
          value={currentStorageLiters}
          onChange={(e) => setCurrentStorageLiters(e.target.value)}
          required
        />

        <Input
          id="source-recharge"
          type="number"
          min={0}
          step="any"
          label={t("sources.recharge")}
          value={dailyRechargeLiters}
          onChange={(e) => setDailyRechargeLiters(e.target.value)}
          required
        />

        <div className="flex items-end pb-2">
          <label
            htmlFor="source-functional"
            className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
          >
            <input
              id="source-functional"
              type="checkbox"
              checked={isFunctional}
              onChange={(e) => setIsFunctional(e.target.checked)}
              className="h-4 w-4 rounded-[2px] border-rule accent-well"
            />
            <span>{t("sources.functional")}</span>
          </label>
        </div>
      </div>

      {errors.length > 0 ? (
        <ul
          role="alert"
          className="space-y-1.5 rounded-[6px] border border-risk-high/40 bg-risk-high-bg px-3 py-2.5 text-xs font-medium text-risk-high"
        >
          {errors.map((errKey) => (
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

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" variant="primary">
          {initialSource ? t("sources.update") : t("sources.add")}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t("sources.cancel")}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
