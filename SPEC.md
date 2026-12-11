# Drought-App Specification (`SPEC.md`)

## 1. Purpose

`drought-app` is a village-level drought preparedness and water planning tool built with Next.js 16 (App Router, TypeScript, Turbopack). It enables rural communities and local water/agriculture planners to inventory water sources, calculate seasonal water supply against domestic, livestock, and agricultural demand, assess drought risk (`Low`, `Medium`, `High`), generate actionable mitigation plans and crop recommendations, and produce a printable summary report. All user-facing text supports English (`en`) and Hindi (`hi`).

---

## 2. Target Users

1. **Gram Panchayat & Village Water Committee Members**: Enter and update local water sources, population, livestock, and crop areas; review daily/seasonal water balance and action items.
2. **Block / District Agriculture & Water Officers**: Review drought risk assessments, advise crop shifts, and export/print village summary reports.
3. **Demo / Guest Planners**: Explore the full workflow immediately using preloaded realistic village data (`data/demo-village.json`).

---

## 3. Product Flow & The 7 Pages

Flow: **Login → Dashboard → Sources → Budget → Risk → Plan → Report**

| Route | File | Purpose |
| :--- | :--- | :--- |
| `/login` | `app/login/page.tsx` | Simple role/village sign-in or "Load Demo Village" entry; saves session & active village to `localStorage`. |
| `/dashboard` | `app/dashboard/page.tsx` | High-level overview: village population, total supply, total demand, balance, current `RiskBadge`, and quick links. |
| `/sources` | `app/sources/page.tsx` | Manage water sources (`SourceForm`: add/edit/delete/toggle functional status) and update village population, livestock, crops, and rainfall. |
| `/budget` | `app/budget/page.tsx` | Supply vs. demand breakdown (`BudgetChart`, `StatCard`) across domestic, livestock, and agricultural sectors, plus days of supply. |
| `/risk` | `app/risk/page.tsx` | Drought risk level (`Low` / `Medium` / `High`), numeric risk score (0–100), and key risk drivers (supply ratio, rainfall deficit, source functionality). |
| `/plan` | `app/plan/page.tsx` | Prioritized mitigation `ActionCard`s and `CropRecommendation`s (recommended crops vs. crops to avoid for the current risk level). |
| `/report` | `app/report/page.tsx` | Printable summary combining village profile, water sources, budget, risk assessment, action plan, and crop recommendations. |

*(Root `app/page.tsx` redirects or links into `/login` or `/dashboard`.)*

---

## 4. Data Model (`lib/types.ts`)

All types are strictly typed (no `any`) and exported from `lib/types.ts`:

- `Language`: `"en" | "hi"`
- `WaterSourceType`: `"borewell" | "open_well" | "pond" | "check_dam" | "canal" | "tanker"`
- `WaterSource`:
  - `id: string`
  - `name: string`
  - `type: WaterSourceType`
  - `capacityLiters: number`
  - `currentStorageLiters: number`
  - `dailyRechargeLiters: number`
  - `isFunctional: boolean`
- `LivestockCounts`:
  - `cattle: number`
  - `buffalo: number`
  - `goatSheep: number`
- `IrrigationMethod`: `"flood" | "drip" | "sprinkler" | "rainfed"`
- `CropPlot`:
  - `id: string`
  - `cropId: string`
  - `areaHectares: number`
  - `irrigationMethod: IrrigationMethod`
- `VillageProfile`:
  - `id: string`
  - `name: string`
  - `district: string`
  - `state: string`
  - `population: number`
  - `households: number`
  - `planningHorizonDays: number`
  - `recentRainfallMm: number`
  - `normalRainfallMm: number`
  - `livestock: LivestockCounts`
  - `sources: WaterSource[]`
  - `crops: CropPlot[]`
- `BudgetBreakdown`:
  - `totalSupplyLiters: number`
  - `domesticDemandLiters: number`
  - `livestockDemandLiters: number`
  - `agriculturalDemandLiters: number`
  - `totalDemandLiters: number`
  - `balanceLiters: number`
  - `supplyToDemandRatio: number`
  - `perCapitaDailyLiters: number`
  - `daysOfSupply: number`
- `RiskLevel`: `"low" | "medium" | "high"`
- `RiskAssessment`:
  - `level: RiskLevel`
  - `score: number` (0–100)
  - `supplyDemandRatio: number`
  - `rainfallDeficitPercent: number`
  - `functionalSourceRatio: number`
  - `drivers: string[]` (i18n translation keys)
- `ActionPriority`: `"immediate" | "short_term" | "seasonal"`
- `ActionCategory`: `"conservation" | "supply" | "agriculture" | "governance"`
- `ActionItem`:
  - `id: string`
  - `titleKey: string`
  - `descriptionKey: string`
  - `priority: ActionPriority`
  - `category: ActionCategory`
  - `applicableRiskLevels: RiskLevel[]`
- `WaterNeedCategory`: `"low" | "medium" | "high"`
- `CropRule`:
  - `cropId: string`
  - `nameKey: string`
  - `waterNeedCategory: WaterNeedCategory`
  - `waterMmPerSeason: number`
  - `seasonLengthDays: number`
  - `suitableRiskLevels: RiskLevel[]`
  - `reasonKey: string`
- `DroughtPlan`:
  - `riskLevel: RiskLevel`
  - `actions: ActionItem[]`
  - `recommendedCrops: CropRule[]`
  - `cropsToAvoid: CropRule[]`
- `RulesConfig`: Structured configuration loaded from `data/rules.json` containing all demand norms, irrigation multipliers, risk thresholds, scoring weights, action templates, and crop rules.
- `UserSession`: `{ username: string; role: "planner" | "officer"; villageId: string; loggedInAt: string }`
- `ValidationResult`: `{ valid: boolean; errors: string[] }`

---

## 5. Water Budget Formulas (`lib/budget.ts`)

All coefficients and norms are read from `data/rules.json` (no hardcoded thresholds in code).

Let $H = \text{planningHorizonDays}$ (default 120 days for a dry season).

1. **Total Supply (Liters)**:
   Only functional sources (`isFunctional === true`) contribute:
   $$\text{sourceSupply}_i = \min(\text{currentStorageLiters}_i, \text{capacityLiters}_i) + \text{dailyRechargeLiters}_i \times H$$
   $$\text{totalSupplyLiters} = \sum_{i \in \text{functional}} \text{sourceSupply}_i$$

2. **Domestic Demand (Liters)**:
   $$\text{domesticDemandLiters} = \text{population} \times \text{domesticLitersPerPersonPerDay} \times H$$
   *(Default `55` LPCD in `data/rules.json` follows the Jal Jeevan Mission rural drinking water norm.)*

3. **Livestock Demand (Liters)**:
   $$\text{livestockDemandLiters} = (\text{cattle} \times r_{\text{cattle}} + \text{buffalo} \times r_{\text{buffalo}} + \text{goatSheep} \times r_{\text{goatSheep}}) \times H$$

4. **Agricultural Demand (Liters)**:
   Since $1\text{ ha} \times 1\text{ mm} = 10{,}000\text{ L}$, and scaling by $\min\left(1, \frac{H}{\text{seasonLengthDays}}\right)$ (with `"rainfed"` irrigation multiplier set to `0` in `data/rules.json`):
   $$\text{cropDemand}_j = \text{areaHectares}_j \times \text{waterMmPerSeason}(\text{cropId}_j) \times 10{,}000 \times \text{irrigationMultiplier}(\text{method}_j) \times \min\left(1, \frac{H}{\text{seasonLengthDays}(\text{cropId}_j)}\right)$$
   $$\text{agriculturalDemandLiters} = \sum_j \text{cropDemand}_j$$

5. **Total Demand, Balance, Ratio & Days of Supply**:
   - $\text{totalDemandLiters} = \text{domesticDemandLiters} + \text{livestockDemandLiters} + \text{agriculturalDemandLiters}$
   - $\text{balanceLiters} = \text{totalSupplyLiters} - \text{totalDemandLiters}$
   - $\text{supplyToDemandRatio} = \frac{\text{totalSupplyLiters}}{\text{totalDemandLiters}}$ (if $\text{totalDemandLiters} = 0$: `1` when $\text{totalSupplyLiters} > 0$, `0` when $\text{totalSupplyLiters} = 0$)
   - $\text{perCapitaDailyLiters} = \frac{\text{totalSupplyLiters}}{\text{population} \times H}$ (0 if population or $H \le 0$)
   - $\text{daysOfSupply} = \frac{\text{totalSupplyLiters}}{\text{totalDemandLiters} / H}$ (0 if demand $\le 0$ or $H \le 0$)

---

## 6. Risk Rules (`lib/risk.ts`)

All thresholds and weights come from `data/rules.json`.

> **Note on Thresholds:** The rainfall deficit thresholds (`20%` for Medium and `40%` for High) are early-warning planning levels set below the India Meteorological Department (IMD) meteorological drought definitions (drought above `25%` deficit, severe drought above `50%`).

### Computed Indicators
- `supplyDemandRatio`: from `BudgetBreakdown`
- `rainfallDeficitPercent`:
  $$\max\left(0, \frac{\text{normalRainfallMm} - \text{recentRainfallMm}}{\text{normalRainfallMm}} \times 100\right)$$
  (0 if `normalRainfallMm <= 0`)
- `functionalSourceRatio`:
  $$\frac{\text{count of functional sources}}{\text{total sources}}$$
  (0 if `sources.length === 0`)

### Classification Rules
1. **High Risk (`"high"`)** if ANY of:
   - `totalSupplyLiters <= 0`
   - `supplyDemandRatio < rules.risk.high.maxSupplyRatio` (e.g. `0.75`)
   - `rainfallDeficitPercent >= rules.risk.high.minRainfallDeficitPercent` AND `supplyDemandRatio < rules.risk.medium.maxSupplyRatio` (rainfall deficit alone only triggers Medium)
   - `functionalSourceRatio < rules.risk.high.minFunctionalSourceRatio` (e.g. `0.5`)
2. **Medium Risk (`"medium"`)** if not High and ANY of:
   - `supplyDemandRatio < rules.risk.medium.maxSupplyRatio` (e.g. `1.05`)
   - `rainfallDeficitPercent >= rules.risk.medium.minRainfallDeficitPercent` (e.g. `20`)
   - `functionalSourceRatio < rules.risk.medium.minFunctionalSourceRatio` (e.g. `0.8`)
3. **Low Risk (`"low"`)** otherwise.

### Risk Score (0–100)
Weights are defined in `data/rules.json` (`rules.risk.weights`: `supplyDeficit`, `rainfallDeficit`, `sourceFailure`) and must sum to `1`.

Let $R_{\text{med}} = \text{rules.risk.medium.maxSupplyRatio}$:
- $C_{\text{supply}} = \text{clamp}\left(\frac{R_{\text{med}} - \text{supplyDemandRatio}}{R_{\text{med}}},\; 0,\; 1\right) \times 100$
- $C_{\text{rainfall}} = \text{clamp}(\text{rainfallDeficitPercent},\; 0,\; 100)$
- $C_{\text{source}} = \text{clamp}(1 - \text{functionalSourceRatio},\; 0,\; 1) \times 100$

$$\text{score} = \text{round}\Big(\text{clamp}\big(w_{\text{supply}} \cdot C_{\text{supply}} + w_{\text{rainfall}} \cdot C_{\text{rainfall}} + w_{\text{source}} \cdot C_{\text{source}},\; 0,\; 100\big)\Big)$$

### Drivers
List of i18n keys (`risk.driver.zero_supply`, `risk.driver.supply_deficit`, `risk.driver.rainfall_deficit`, `risk.driver.source_failure`, or `risk.driver.stable`) corresponding to the triggered conditions.

---

## 7. Plan Logic (`lib/plan.ts`)

1. **Actions**: Filters `rules.actions` where `applicableRiskLevels` includes the assessed `RiskLevel`, ordered by priority (`immediate` → `short_term` → `seasonal`).
2. **Crop Recommendations**:
   - `recommendedCrops`: Crops from `rules.crops` whose `suitableRiskLevels` includes the current `RiskLevel`, sorted by `waterMmPerSeason` ascending (favoring drought-tolerant crops).
   - `cropsToAvoid`: Crops from `rules.crops` whose `suitableRiskLevels` does NOT include the current `RiskLevel` (e.g., high-water crops like paddy rice during `medium` or `high` risk).

---

## 8. Persistence, Validation & i18n

- **`lib/storage.ts`**: Safe `localStorage` wrapper guarded with `typeof window !== "undefined"` for village profile, user session, and selected language.
- **`lib/validation.ts`**: Pure validation functions for `WaterSource`, `CropPlot`, and `VillageProfile` returning `{ valid, errors }` with i18n error keys. Rejects any `CropPlot` whose `cropId` is not present in `rules.crops`.
- **`lib/i18n.ts`**: Pure translation lookup reading `data/translations.json` for `"en"` and `"hi"`, with fallback to `"en"` or the key itself.
