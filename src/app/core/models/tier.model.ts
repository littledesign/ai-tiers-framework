// Tier identifiers are kept as string-literal unions (not enums) so they can be
// used directly as object keys, JSON-serialized, and round-tripped through
// URL-encoded share links without any transform.
export type TierId = 'TIER_1' | 'TIER_2' | 'TIER_3';

export type RiskLevel = 'low' | 'medium' | 'high';

// ng-zorro Tag color names. Restricted to the set we actually use for tiers.
export type NzTagColor = 'green' | 'gold' | 'red' | 'default';

// Static metadata about a tier. Lives in tiers.config.ts and is injected by
// the decision engine into the AssessmentResult — never mutated at runtime.
export interface Tier {
  id: TierId;
  // Short label like "Tier 1" — used in the stepper, badges, and tag chips.
  label: string;
  // Human name like "AI-Accelerated UX".
  name: string;
  tagline: string;
  // Hex color for the badge / left border / icon background.
  color: string;
  // Light tint of the same hue for icon backgrounds.
  bgColor: string;
  // Streamline icon name registered in IconComponent.
  icon: string;
  // ng-zorro Tag color used in tables and quick chips.
  riskTagColor: NzTagColor;
  uxRole: string;
  aiRole: string;
  defaultRisk: RiskLevel;
  timelineImpact: string;
  useWhen: string[];
  defaultNextSteps: string[];
}
