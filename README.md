# AI Usage Tiers Framework

Enterprise decision-support tool that helps product teams determine the **appropriate level of UX involvement** when using AI in product development.

## What this app does

- **Step 1 — Project context**: name, team, user-facing/internal, stage
- **Step 2 — Decision tree**: dynamic branching Q1–Q4 to recommend Tier 1/2/3
- **Step 3 — Guardrails**: 8 readiness checks, gap scoring, escalation to Tier 1 when needed
- **Step 4 — Results**: tier, risk, confidence, “why this tier”, next steps, timeline impact
- **Export/share**:
  - “Download summary (PDF)” via browser print (uses the app’s print stylesheet)
  - “JSON” download of the full assessment payload
  - “Share” copies a URL hash that round-trips the assessment (no backend)

## Tech stack

- **Angular**: standalone components, signals state
- **UI**: ng-zorro-antd (Ant Design for Angular)
- **Styling**: SCSS + Tailwind utilities (prefixed `tw-`, preflight disabled)
- **State**: `AssessmentStateService` (signals) + `localStorage` persistence
- **Decision logic**: `DecisionEngineService` (pure data-in/data-out)

## Run locally

Install:

```bash
npm install
```

Start dev server:

```bash
npm start
```

Open `http://localhost:4200/`.

Build production bundle:

```bash
npm run build
```

## Where to change tiers, questions, and guardrails

Everything is config-driven:

- Tier metadata and default next steps: `src/app/core/config/tiers.config.ts`
- Decision-tree questions (Q1–Q4): `src/app/core/config/questions.config.ts`
- Guardrail items + thresholds: `src/app/core/config/guardrails.config.ts`

## Key architecture files

- Decision engine: `src/app/core/services/decision-engine.service.ts`
- Signals state store: `src/app/core/services/assessment-state.service.ts`
- Export/share helpers: `src/app/core/services/export.service.ts`
- Admin usage tracking (mock): `src/app/core/services/usage-tracker.service.ts`

## Notes

- The build currently includes the **ng-zorro CSS bundle** (`ng-zorro-antd/ng-zorro-antd.min.css`) for reliability. This increases CSS size but avoids brittle per-component CSS imports.
- Tailwind warns “No utility classes detected” because we prefix utilities with `tw-` and use them minimally. It’s safe to ignore, or add Tailwind classes in templates if desired.
