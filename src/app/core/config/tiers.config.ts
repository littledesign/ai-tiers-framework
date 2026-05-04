import { Tier } from '../models/tier.model';

// Single source of truth for tier metadata. UX leadership can tweak labels,
// next steps, and timelines here without touching component code.
//
// Order matters: the array is rendered top-to-bottom in the comparison view.
export const TIERS: readonly Tier[] = [
  {
    id: 'TIER_1',
    label: 'Tier 1',
    name: 'AI-Accelerated UX',
    tagline:
      'UX leads the work and uses AI as a force multiplier. The right default when impact is high or research is missing.',
    color: '#237D31',
    bgColor: '#E8F1EA',
    icon: 'shield-check',
    riskTagColor: 'green',
    uxRole: 'Lead — owns research, design, and validation end-to-end.',
    aiRole: 'Assistive — speeds up exploration, drafts, and analysis.',
    defaultRisk: 'low',
    timelineImpact: 'Standard UX timeline. AI saves time inside it, not around it.',
    useWhen: [
      'The work directly affects users and you do not yet have validated research.',
      'Stakes are high (production, regulated, customer-trust).',
      'You are unsure whether existing patterns apply.',
    ],
    defaultNextSteps: [
      'Schedule a UX kickoff with a researcher and designer.',
      'Define success metrics and who owns them before any AI output ships.',
      'Plan a validation round (usability test or guerrilla research).',
      'Confirm accessibility and design-system review checkpoints.',
    ],
  },
  {
    id: 'TIER_2',
    label: 'Tier 2',
    name: 'Partner-Led with UX Validation',
    tagline:
      'A non-UX partner can drive the build. UX reviews, validates, and signs off before anything reaches users.',
    color: '#B8860B',
    bgColor: '#FDF6E3',
    icon: 'eye',
    riskTagColor: 'gold',
    uxRole: 'Validator — reviews against research, design system, and a11y; sign-off required.',
    aiRole: 'Co-builder — generates options the partner picks from.',
    defaultRisk: 'medium',
    timelineImpact: 'Faster than Tier 1 when validated research exists. Add a UX review checkpoint.',
    useWhen: [
      'Validated research already exists for this user need.',
      'Pre-production work (prototypes, internal tools, experiments).',
      'Accessibility, edge cases, and design-system alignment can be confidently verified.',
    ],
    defaultNextSteps: [
      'Identify the UX reviewer and book a validation slot.',
      'Pull the relevant research artifacts and design-system tokens.',
      'Document AI prompts and decisions for the review.',
      'Plan one round of validation before production.',
    ],
  },
  {
    id: 'TIER_3',
    label: 'Tier 3',
    name: 'AI Without UX',
    tagline:
      'No direct user impact. AI can lead. Use sparingly — escalate the moment users enter the picture.',
    color: '#B23A3A',
    bgColor: '#FBECEC',
    icon: 'cpu',
    riskTagColor: 'red',
    uxRole: 'Not required. Available on request for spot guidance.',
    aiRole: 'Lead — drives the work end-to-end.',
    defaultRisk: 'high',
    timelineImpact: 'Fastest path. Risk shifts from quality to misuse — guardrails matter.',
    useWhen: [
      'The work has no direct user-facing surface (back-office automations, internal scripts).',
      'Output is consumed by a small, technical audience that can self-correct.',
      'Quality bar is "good enough to inform a person", not "ready to ship to a customer".',
    ],
    defaultNextSteps: [
      'Confirm in writing that no user-facing surface is changing.',
      'Document who owns the AI output and how errors will be caught.',
      'Re-run this assessment if scope expands toward users.',
    ],
  },
] as const;

// Convenience lookup used across the app.
export const TIER_BY_ID = Object.fromEntries(TIERS.map((t) => [t.id, t])) as Record<
  Tier['id'],
  Tier
>;
