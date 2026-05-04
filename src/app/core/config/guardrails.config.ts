// Guardrails are the lightweight readiness check the user runs after the
// decision tree. Each item is a single yes/no question. The thresholds below
// translate the count of "no" answers (gaps) into a result modifier.

export interface GuardrailItem {
  id: string;
  label: string;
  // Shown under the label as supporting context.
  help: string;
  // Tooltip glossary terms surfaced via InfoTooltip.
  glossary?: Record<string, string>;
}

export const GUARDRAILS: readonly GuardrailItem[] = [
  {
    id: 'research_foundation',
    label: 'Research foundation exists',
    help: 'There is recent, documented research relevant to this work — not just opinion or competitive scans.',
    glossary: {
      'research foundation':
        'A body of user research (interviews, usability tests, analytics) that informs the design decisions.',
    },
  },
  {
    id: 'success_metrics',
    label: 'Success metrics are defined',
    help: 'You can name the metric(s) that will tell you whether this worked, and someone owns each one.',
  },
  {
    id: 'accessibility',
    label: 'Accessibility is considered',
    help: 'WCAG 2.1 AA at a minimum: keyboard, screen reader, contrast, semantic structure.',
    glossary: {
      accessibility:
        'Making sure people with disabilities can use the product. AA is the minimum legal bar in most enterprises.',
    },
  },
  {
    id: 'design_system',
    label: 'Design-system compliance',
    help: 'Components, tokens, and patterns match the published design system. No bespoke drift.',
  },
  {
    id: 'validation_plan',
    label: 'A validation plan exists',
    help: 'You know how and when you will check the work with real users before broad release.',
  },
  {
    id: 'ux_involved_early',
    label: 'UX was involved early',
    help: 'A UX partner has reviewed the brief or the AI plan before any meaningful build.',
  },
  {
    id: 'edge_cases',
    label: 'Edge cases are mapped',
    help: 'Empty states, error states, slow networks, unexpected inputs, and the long tail of real users.',
  },
  {
    id: 'review_owner',
    label: 'A named UX reviewer is on the hook',
    help: 'A specific person — not "the UX team" — has agreed to sign off before launch.',
  },
] as const;

// Thresholds expressed as inclusive max for each band. A "gap" is one
// guardrail the user did NOT mark as covered (false or unanswered both count).
export const GUARDRAIL_THRESHOLDS = {
  proceed: { maxGaps: 2, label: 'Proceed', tone: 'success' as const },
  warning: { maxGaps: 4, label: 'Warning — close gaps', tone: 'warning' as const },
  escalate: { maxGaps: Infinity, label: 'Escalate to Tier 1', tone: 'error' as const },
} as const;

export type GuardrailBand = keyof typeof GUARDRAIL_THRESHOLDS;

// Pure helper used by both the decision engine and the guardrails step UI.
export function bandForGapCount(gaps: number): GuardrailBand {
  if (gaps <= GUARDRAIL_THRESHOLDS.proceed.maxGaps) return 'proceed';
  if (gaps <= GUARDRAIL_THRESHOLDS.warning.maxGaps) return 'warning';
  return 'escalate';
}
