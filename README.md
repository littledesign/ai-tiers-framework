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
- **State**: `AssessmentStateService` (signals) + browser persistence for in-progress assessment
- **Usage history**: Supabase (`usage_records` table) via `UsageTrackerService`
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
- Usage history (Supabase): `src/app/core/services/usage-tracker.service.ts`

## Deploy to GitHub + Vercel

Git is initialized and the first commit is already created locally.

### 1) Create an empty repo on GitHub

Create a new repository (no README). Copy its HTTPS URL, e.g. `https://github.com/YOU/ai-tiers-framework.git`.

### 2) Push this project

From the project folder:

```bash
git remote add origin https://github.com/YOU/YOUR-REPO.git
git push -u origin main
```

If GitHub shows `main` vs `master`, follow the branch name GitHub suggests.

### 3) Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. **Add New Project** → **Import** your repository.
3. Vercel reads `vercel.json`:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/ai-tiers-framework/browser`
4. Click **Deploy**.

Client-side routing (`/compare`, `/admin`) works via the SPA rewrite in `vercel.json`.

### Supabase

Ensure the `usage_records` table and RLS policies exist in Supabase (see earlier SQL). Keys live in `src/environments/` for now; for production, prefer **Vercel Environment Variables** and load them at build time or via a small config pattern.

## Notes

- The build currently includes the **ng-zorro CSS bundle** (`ng-zorro-antd/ng-zorro-antd.min.css`) for reliability. This increases CSS size but avoids brittle per-component CSS imports.
- Tailwind warns “No utility classes detected” because we prefix utilities with `tw-` and use them minimally. It’s safe to ignore, or add Tailwind classes in templates if desired.
