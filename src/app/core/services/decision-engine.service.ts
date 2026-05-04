import { Injectable } from '@angular/core';
import {
  Assessment,
  AssessmentResult,
  DecisionAnswers,
  GuardrailAnswers,
  ProjectContext,
} from '../models/assessment.model';
import { RiskLevel, TierId } from '../models/tier.model';
import { TIER_BY_ID } from '../config/tiers.config';
import { DECISION_QUESTIONS } from '../config/questions.config';
import {
  GUARDRAILS,
  GUARDRAIL_THRESHOLDS,
  bandForGapCount,
} from '../config/guardrails.config';

// Pure decision-making service. No state, no DOM, no signals — just data in,
// data out. This makes it trivially unit-testable and lets the same logic
// power the live summary panel AND the final results page.
@Injectable({ providedIn: 'root' })
export class DecisionEngineService {
  /**
   * Top-level entry point. Walks the decision tree, then applies guardrail
   * adjustments, then assembles the final result with reasons and next steps.
   */
  evaluate(assessment: Assessment): AssessmentResult {
    const treeOutcome = this.walkDecisionTree(assessment.decisionAnswers);
    const guardrailOutcome = this.evaluateGuardrails(assessment.guardrailAnswers);
    return this.assembleResult(
      assessment.context,
      assessment.decisionAnswers,
      treeOutcome,
      guardrailOutcome,
    );
  }

  // ==========================================================================
  // Decision tree walking
  // ==========================================================================

  /**
   * Walk Q1 -> Q4 in order, collecting per-question reasons. Stops early if
   * a question's option has `forceTier`. Q2-Q4 are skipped when the user
   * answered "no" to Q1 (no user impact).
   */
  private walkDecisionTree(answers: DecisionAnswers): {
    tier: TierId;
    reasons: string[];
    confidenceModifier: number;
  } {
    let tier: TierId = 'TIER_2'; // sensible default if all questions are "yes"
    const reasons: string[] = [];
    let confidenceModifier = 0;
    let lastAnswerId: string | null = null;

    for (const question of DECISION_QUESTIONS) {
      // Skip questions whose dependency wasn't satisfied (e.g. Q2-Q4 after
      // Q1=no). Lets the engine respect the "no user impact" short-circuit.
      if (
        question.skipIfPreviousAnswerIn &&
        lastAnswerId !== null &&
        question.skipIfPreviousAnswerIn.includes(lastAnswerId)
      ) {
        continue;
      }

      const answerId = answers[question.id];
      if (!answerId) continue; // user hasn't answered yet — skip silently
      lastAnswerId = answerId;

      const option = question.options.find((o) => o.id === answerId);
      if (!option) continue;

      if (option.reason) reasons.push(option.reason);
      if (option.reducesConfidence) confidenceModifier -= 15;

      if (option.forceTier) {
        tier = option.forceTier;
        break; // forceTier is a hard short-circuit
      }
      if (option.recommendTier) {
        tier = option.recommendTier;
      }
    }

    return { tier, reasons, confidenceModifier };
  }

  // ==========================================================================
  // Guardrails
  // ==========================================================================

  /**
   * Count how many guardrails are NOT covered. Unanswered guardrails count
   * as gaps too — leadership should always know they were skipped, not just
   * silently treat them as covered.
   */
  private evaluateGuardrails(answers: GuardrailAnswers): {
    gaps: number;
    answered: number;
    band: ReturnType<typeof bandForGapCount>;
    missingLabels: string[];
  } {
    let gaps = 0;
    let answered = 0;
    const missingLabels: string[] = [];

    for (const item of GUARDRAILS) {
      const ans = answers[item.id];
      if (ans === true) {
        answered += 1;
      } else if (ans === false) {
        gaps += 1;
        answered += 1;
        missingLabels.push(item.label);
      } else {
        gaps += 1; // unanswered counts as a gap
        missingLabels.push(item.label);
      }
    }

    return { gaps, answered, band: bandForGapCount(gaps), missingLabels };
  }

  // ==========================================================================
  // Result assembly
  // ==========================================================================

  /**
   * Combine tree outcome + guardrails into the final AssessmentResult, applying
   * any escalations and generating dynamic copy specific to the user's answers.
   */
  private assembleResult(
    context: ProjectContext,
    decisionAnswers: DecisionAnswers,
    tree: { tier: TierId; reasons: string[]; confidenceModifier: number },
    guardrails: ReturnType<DecisionEngineService['evaluateGuardrails']>,
  ): AssessmentResult {
    const warnings: string[] = [];
    let finalTier = tree.tier;
    let wasEscalated = false;

    // Guardrail escalation: 5+ gaps overrides the tree to Tier 1.
    if (guardrails.band === 'escalate' && finalTier !== 'TIER_1') {
      finalTier = 'TIER_1';
      wasEscalated = true;
      warnings.push(
        `${guardrails.gaps} of ${GUARDRAILS.length} guardrails are not in place. Escalated to Tier 1 to protect users.`,
      );
    } else if (guardrails.band === 'warning') {
      warnings.push(
        `${guardrails.gaps} guardrails need attention before proceeding. Tier stands but address gaps first.`,
      );
    }

    // Production-stage check: if the user is going to production but the
    // engine landed on Tier 3, surface a warning. Should be rare (Q1=no users
    // is the only path) but worth flagging.
    if (context.stage === 'production' && finalTier === 'TIER_3') {
      warnings.push(
        'Stage is production. Confirm there is truly no user-facing surface — re-run the assessment if anything reaches users.',
      );
    }

    const tier = TIER_BY_ID[finalTier];

    const reasons = [...tree.reasons];
    if (wasEscalated) {
      reasons.push(
        `Guardrail gaps (${guardrails.gaps}) crossed the escalation threshold (${
          GUARDRAIL_THRESHOLDS.warning.maxGaps + 1
        }+).`,
      );
    }

    const nextSteps = this.buildNextSteps(tier.defaultNextSteps, guardrails.missingLabels);
    const risk = this.deriveRisk(finalTier, guardrails.band, context.stage);
    const confidence = this.deriveConfidence(
      decisionAnswers,
      tree.confidenceModifier,
      guardrails.answered,
    );
    const whatWouldChangeIt = this.buildCounterfactuals(finalTier, decisionAnswers);

    return {
      tier: finalTier,
      risk,
      confidence,
      reasons,
      nextSteps,
      warnings,
      timelineImpact: tier.timelineImpact,
      whatWouldChangeIt,
      wasEscalated,
    };
  }

  /**
   * Stitch tier-default next steps with any guardrail-specific gap actions, so
   * the user gets a single actionable list instead of two disconnected ones.
   */
  private buildNextSteps(defaults: string[], missingLabels: string[]): string[] {
    const steps = [...defaults];
    if (missingLabels.length > 0 && missingLabels.length <= 3) {
      // Be specific when there are only a few gaps; vague when there are many.
      steps.push(`Close the following gaps before proceeding: ${missingLabels.join(', ')}.`);
    } else if (missingLabels.length > 3) {
      steps.push(
        `Close ${missingLabels.length} guardrail gaps with the UX partner before proceeding.`,
      );
    }
    return steps;
  }

  /**
   * Risk level derives from the tier baseline, guardrail band, and stage. The
   * matrix is intentionally simple — we'd rather over-warn than under-warn.
   */
  private deriveRisk(
    tier: TierId,
    band: ReturnType<typeof bandForGapCount>,
    stage: ProjectContext['stage'],
  ): RiskLevel {
    const base: Record<TierId, RiskLevel> = {
      TIER_1: 'low',
      TIER_2: 'medium',
      TIER_3: 'high',
    };
    let risk = base[tier];
    if (band === 'warning' && risk === 'low') risk = 'medium';
    if (band === 'escalate') risk = 'high';
    if (stage === 'production' && tier === 'TIER_3') risk = 'high';
    return risk;
  }

  /**
   * Confidence starts at 100 and is reduced by:
   *   - "Unsure" answers (tracked via tree.confidenceModifier, -15 each)
   *   - Unanswered guardrails (-5 per skipped guardrail)
   *   - Missing decision-tree answers (-10 per skipped question that should
   *     have been answered given the user's prior choices)
   * Clamped to [10, 100] so we never show "0% confident".
   */
  private deriveConfidence(
    answers: DecisionAnswers,
    treeModifier: number,
    guardrailsAnswered: number,
  ): number {
    let confidence = 100 + treeModifier;
    confidence -= (GUARDRAILS.length - guardrailsAnswered) * 5;

    let lastAnswer: string | null = null;
    for (const q of DECISION_QUESTIONS) {
      if (
        q.skipIfPreviousAnswerIn &&
        lastAnswer !== null &&
        q.skipIfPreviousAnswerIn.includes(lastAnswer)
      ) {
        continue;
      }
      const a = answers[q.id];
      if (!a) confidence -= 10;
      lastAnswer = a ?? lastAnswer;
    }

    return Math.max(10, Math.min(100, Math.round(confidence)));
  }

  /**
   * "What would change this tier?" suggestions. Hand-tuned per current tier
   * because a generic algorithm would feel hollow — these are leadership
   * conversations, not regex matches.
   */
  private buildCounterfactuals(tier: TierId, answers: DecisionAnswers): string[] {
    if (tier === 'TIER_1') {
      const out: string[] = [];
      if (answers['q2_research_exists'] !== 'yes') {
        out.push('Investing in validated research would unlock Tier 2 (partner-led).');
      }
      if (answers['q4_quality_bar'] !== 'yes') {
        out.push(
          'Closing the accessibility / edge-case / design-system gaps would unlock Tier 2.',
        );
      }
      out.push('Lowering scope below production would also reduce required UX involvement.');
      return out;
    }
    if (tier === 'TIER_2') {
      return [
        'Skipping the validation step would push this back to Tier 1.',
        'Significant scope changes (new user groups, new flows) should trigger a re-assessment.',
      ];
    }
    return [
      'Any change that introduces a user-facing surface immediately escalates to Tier 1 or 2.',
      'Re-run this assessment if scope expands or stage advances.',
    ];
  }
}
