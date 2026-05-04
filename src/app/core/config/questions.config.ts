import { Question } from '../models/question.model';

// Decision-tree questions, in display order. The DecisionEngine walks them
// sequentially and applies branching via `forceTier` and `recommendTier` on
// each option. Tweak wording or thresholds here, not in components.
export const DECISION_QUESTIONS: readonly Question[] = [
  {
    id: 'q1_user_impact',
    order: 1,
    prompt: 'Does this work directly impact users?',
    help:
      'Anything a customer or end user can see, touch, or be affected by — including indirect impact via reports, recommendations, or automated decisions.',
    glossary: {
      'directly impact users':
        'A change reaches a real person who is not on your build team. If in doubt, the answer is yes.',
    },
    options: [
      {
        id: 'yes',
        label: 'Yes — users will see, use, or be affected by this.',
        reason: 'You confirmed real user impact, so UX involvement is required.',
      },
      {
        id: 'no',
        label: 'No — purely internal, back-office, or technical work.',
        forceTier: 'TIER_3',
        reason: 'No direct user impact, so AI can lead without UX involvement.',
      },
      {
        id: 'unsure',
        label: "I'm not sure.",
        forceTier: 'TIER_1',
        reason: 'Uncertainty about user impact defaults to Tier 1 to protect users.',
        reducesConfidence: true,
      },
    ],
  },
  {
    id: 'q2_research_exists',
    order: 2,
    prompt: 'Does UX already have validated research for this work?',
    help:
      'Research is "validated" when it has been tested with real users and signed off — not just internal opinion or competitor analysis.',
    glossary: {
      'validated research':
        'Findings that came from talking to or testing with real users, documented and reviewed by a UX researcher.',
    },
    skipIfPreviousAnswerIn: ['no'],
    options: [
      {
        id: 'yes',
        label: 'Yes — there is recent, validated research that covers this.',
        reason: 'Validated research exists, which lowers the need for full UX leadership.',
      },
      {
        id: 'no',
        label: 'No — no validated research, or research is outdated.',
        forceTier: 'TIER_1',
        reason: 'Without validated research, UX must lead so we do not ship blind.',
      },
      {
        id: 'unsure',
        label: "I'm not sure.",
        forceTier: 'TIER_1',
        reason: 'When research status is unclear, default to Tier 1 to be safe.',
        reducesConfidence: true,
      },
    ],
  },
  {
    id: 'q3_production',
    order: 3,
    prompt: 'Is this going to production?',
    help:
      'Production = anything users can actually reach. Internal alphas with real users count. Sandboxed prototypes do not.',
    skipIfPreviousAnswerIn: ['no'],
    options: [
      {
        id: 'yes',
        label: 'Yes — this will reach real users.',
        reason: 'Production-bound work raises the validation bar.',
      },
      {
        id: 'no',
        label: 'No — exploration, prototype, or internal-only experiment.',
        recommendTier: 'TIER_2',
        reason: 'Pre-production work with validated research can be partner-led with UX validation.',
      },
    ],
  },
  {
    id: 'q4_quality_bar',
    order: 4,
    prompt: 'Can you confidently ensure all three of the following?',
    help:
      'Be honest. "Mostly" or "we will figure it out" counts as Unsure. The cost of getting these wrong in production is high.',
    glossary: {
      'accessibility compliance':
        'WCAG 2.1 AA at minimum: keyboard navigation, screen-reader support, contrast ratios, semantic structure.',
      'edge cases handled':
        'Empty states, error states, slow networks, unexpected inputs, and the long tail of real users.',
      'design system alignment':
        'Components, tokens, and patterns match the published design system without drift.',
    },
    skipIfPreviousAnswerIn: ['no'],
    options: [
      {
        id: 'yes',
        label: 'Yes — accessibility, edge cases, AND design-system alignment are covered.',
        recommendTier: 'TIER_2',
        reason:
          'You can vouch for accessibility, edge cases, and design-system alignment, so UX validation is enough.',
      },
      {
        id: 'no',
        label: 'No — at least one of those is not covered.',
        forceTier: 'TIER_1',
        reason: 'Quality gaps in production work require full UX leadership.',
      },
      {
        id: 'unsure',
        label: "I'm not sure.",
        forceTier: 'TIER_1',
        reason: 'Uncertainty about the quality bar defaults to UX leadership.',
        reducesConfidence: true,
      },
    ],
  },
] as const;
