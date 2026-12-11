# drought-app ("Gaon ka khata")

A village-level drought preparedness and water budgeting tool built with Next.js 16 (App Router, TypeScript, Turbopack).

## Workflow

`Login -> Dashboard -> Sources -> Budget -> Risk -> Plan -> Report`

All user-facing copy supports English (`en`) and Hindi (`hi`).

## Domain Norms & Thresholds (`data/rules.json`)

- **Domestic Water Norm:** `55` liters per capita per day (LPCD), following India's **Jal Jeevan Mission** rural drinking water standard.
- **Rainfall Deficit Thresholds:** The `20%` (Medium) and `40%` (High) rainfall deficit thresholds are **early-warning planning levels** set below the India Meteorological Department (IMD) drought definitions (drought above `25%` deficit, severe drought above `50%`).

## Scripts

```bash
npm run dev      # Start development server
npm test         # Run Vitest unit tests
npx tsc --noEmit # TypeScript typecheck
npm run lint     # ESLint
npm run build    # Production build
```
