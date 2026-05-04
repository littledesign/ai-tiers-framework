import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzProgressModule } from 'ng-zorro-antd/progress';

import { AssessmentStateService } from '../../../core/services/assessment-state.service';
import {
  GUARDRAILS,
  GUARDRAIL_THRESHOLDS,
  bandForGapCount,
} from '../../../core/config/guardrails.config';
import { IconComponent } from '../../../shared/icon/icon.component';
import { InfoTooltipComponent } from '../../../shared/info-tooltip/info-tooltip.component';

// Step 3: 8 yes/no checks. Live-counts gaps and shows a tone-coded banner so
// the user immediately sees whether they'll proceed, get a warning, or be
// escalated to Tier 1.
@Component({
  selector: 'app-guardrails-step',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzCheckboxModule,
    NzButtonModule,
    NzAlertModule,
    NzProgressModule,
    IconComponent,
    InfoTooltipComponent,
  ],
  templateUrl: './guardrails.component.html',
  styleUrl: './guardrails.component.scss',
})
export class GuardrailsStepComponent {
  private readonly state = inject(AssessmentStateService);

  readonly next = output<void>();
  readonly prev = output<void>();

  protected readonly guardrails = GUARDRAILS;

  // Live count of "covered" guardrails — true answers only. Unanswered are
  // treated as gaps for the engine, but here we show "X of N covered" to keep
  // progress feedback honest.
  protected readonly coveredCount = computed(() => {
    const answers = this.state.guardrailAnswers();
    return GUARDRAILS.filter((g) => answers[g.id] === true).length;
  });

  protected readonly gapCount = computed(() => GUARDRAILS.length - this.coveredCount());

  protected readonly band = computed(() => bandForGapCount(this.gapCount()));

  // Banner content depends on the band. Centralized here so the template stays
  // declarative.
  protected readonly bannerConfig = computed(() => {
    const b = this.band();
    if (b === 'proceed') {
      return {
        type: 'success' as const,
        title: 'You are clear to proceed',
        description:
          'Two or fewer gaps. The recommended tier on the next step will reflect your decision-tree answers.',
      };
    }
    if (b === 'warning') {
      return {
        type: 'warning' as const,
        title: GUARDRAIL_THRESHOLDS.warning.label,
        description:
          'Three or four gaps remain. Your tier still stands but close these gaps before any AI work proceeds.',
      };
    }
    return {
      type: 'error' as const,
      title: GUARDRAIL_THRESHOLDS.escalate.label,
      description:
        'Five or more gaps. We will escalate the recommendation to Tier 1 to protect users.',
    };
  });

  protected readonly progressColor = computed(() => {
    const b = this.band();
    if (b === 'proceed') return 'var(--color-tier-1)';
    if (b === 'warning') return 'var(--color-tier-2)';
    return 'var(--color-tier-3)';
  });

  protected readonly progressPercent = computed(() =>
    Math.round((this.coveredCount() / GUARDRAILS.length) * 100),
  );

  protected getValue(itemId: string): boolean {
    return this.state.guardrailAnswers()[itemId] === true;
  }

  protected onToggle(itemId: string, checked: boolean) {
    this.state.setGuardrailAnswer(itemId, checked);
  }

  protected onContinue() {
    this.next.emit();
  }

  protected onBack() {
    this.prev.emit();
  }
}
