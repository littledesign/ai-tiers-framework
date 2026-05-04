import { TierId } from './tier.model';

// Each option a user can pick on a decision-tree question. The optional
// `forceTier` short-circuits the tree — picking it ends evaluation immediately
// at that tier (used for Q1 "no impact -> Tier 3").
export interface QuestionOption {
  id: string;
  label: string;
  // If set, picking this answer immediately resolves to this tier and skips
  // remaining questions. Use sparingly — only for unambiguous escalations.
  forceTier?: TierId;
  // If set, picking this answer immediately recommends a tier but the tree
  // still continues so the user can refine via guardrails.
  recommendTier?: TierId;
  // Optional human reason added to the result's `reasons` array.
  reason?: string;
  // For "Unsure" answers we record this to lower the confidence score.
  reducesConfidence?: boolean;
}

export interface Question {
  id: string;
  // Display order in the decision tree (1-indexed for UI labels).
  order: number;
  prompt: string;
  // One-sentence helper text shown under the prompt to educate the user.
  help?: string;
  // Optional tooltip term -> definition map, surfaced by InfoTooltip.
  glossary?: Record<string, string>;
  options: QuestionOption[];
  // If a previous question's answer matches one of these IDs, this question
  // is skipped. Lets us short-circuit Q2-Q4 once Q1 forces Tier 3.
  skipIfPreviousAnswerIn?: string[];
}
