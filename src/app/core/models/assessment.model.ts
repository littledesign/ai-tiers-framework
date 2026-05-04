import { RiskLevel, TierId } from './tier.model';

// Step 1 form data. Pure strings/booleans so the whole assessment can be
// serialized to JSON or a URL hash for sharing.
export interface ProjectContext {
  projectName: string;
  teamName: string;
  isUserFacing: boolean | null;
  isInternalOnly: boolean | null;
  stage: 'exploration' | 'prototype' | 'production' | null;
}

// User answers to the decision-tree questions, keyed by question id.
export type DecisionAnswers = Record<string, string>;

// User answers to guardrail checkboxes — true means "we have this covered".
// Null means "not yet answered".
export type GuardrailAnswers = Record<string, boolean | null>;

// The full assessment input — everything needed to derive a result.
export interface Assessment {
  context: ProjectContext;
  decisionAnswers: DecisionAnswers;
  guardrailAnswers: GuardrailAnswers;
}

// What the engine returns. Everything the Results panel renders comes from
// this object — keeping it as a single shape makes export/import/share trivial.
export interface AssessmentResult {
  tier: TierId;
  risk: RiskLevel;
  // 0-100. Lowered by "Unsure" answers and unanswered guardrails.
  confidence: number;
  // Human-readable bullets — "You said X, so Y" — shown under "Why this tier".
  reasons: string[];
  nextSteps: string[];
  // Soft warnings (e.g. "guardrails gap") that don't change the tier.
  warnings: string[];
  timelineImpact: string;
  // Suggestions for what the user could change to land in a different tier.
  whatWouldChangeIt: string[];
  // Set true when the engine escalated due to too many guardrail gaps.
  wasEscalated: boolean;
}
