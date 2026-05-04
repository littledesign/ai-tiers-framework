import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzProgressModule } from 'ng-zorro-antd/progress';

import { AssessmentStateService } from '../../core/services/assessment-state.service';
import { TIER_BY_ID } from '../../core/config/tiers.config';
import { TierBadgeComponent } from '../../shared/tier-badge/tier-badge.component';
import { IconComponent } from '../../shared/icon/icon.component';

// Sticky right-rail panel that mirrors the engine's current recommendation
// in real time. Acts as a "north star" so the user always knows where they
// stand without reading the bottom of the page.
@Component({
  selector: 'app-summary-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterLink,
    NzCardModule,
    NzTagModule,
    NzDividerModule,
    NzProgressModule,
    TierBadgeComponent,
    IconComponent,
  ],
  templateUrl: './summary-panel.component.html',
  styleUrl: './summary-panel.component.scss',
})
export class SummaryPanelComponent {
  private readonly state = inject(AssessmentStateService);

  protected readonly result = this.state.result;
  protected readonly context = this.state.context;
  protected readonly hasMeaningfulAnswers = this.state.hasMeaningfulAnswers;
  protected readonly tier = computed(() => TIER_BY_ID[this.result().tier]);

  protected readonly riskTone = computed(() => {
    const r = this.result().risk;
    if (r === 'low') return { color: 'green', label: 'Low risk' };
    if (r === 'medium') return { color: 'gold', label: 'Medium risk' };
    return { color: 'red', label: 'High risk' };
  });

  protected readonly confidenceColor = computed(() => {
    const c = this.result().confidence;
    if (c >= 75) return 'var(--color-tier-1)';
    if (c >= 50) return 'var(--color-tier-2)';
    return 'var(--color-tier-3)';
  });
}
