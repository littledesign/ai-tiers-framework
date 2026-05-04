import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzProgressModule } from 'ng-zorro-antd/progress';

import { AssessmentStateService } from '../../../core/services/assessment-state.service';
import { ExportService } from '../../../core/services/export.service';
import { TIER_BY_ID } from '../../../core/config/tiers.config';
import { TierBadgeComponent } from '../../../shared/tier-badge/tier-badge.component';
import { IconComponent } from '../../../shared/icon/icon.component';

// Step 4: the payoff. Renders the engine's full result with tier-specific
// styling, reasons, risks, next steps, and an action row for export & share.
@Component({
  selector: 'app-results-step',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NzCardModule,
    NzButtonModule,
    NzAlertModule,
    NzTagModule,
    NzDividerModule,
    NzProgressModule,
    TierBadgeComponent,
    IconComponent,
  ],
  templateUrl: './results.component.html',
  styleUrl: './results.component.scss',
})
export class ResultsStepComponent {
  private readonly state = inject(AssessmentStateService);
  private readonly exporter = inject(ExportService);

  readonly prev = output<void>();
  readonly reset = output<void>();

  protected readonly result = this.state.result;
  protected readonly context = this.state.context;
  protected readonly tier = computed(() => TIER_BY_ID[this.result().tier]);

  // Risk badge color name maps to ng-zorro Tag color tokens.
  protected readonly riskTag = computed(() => {
    const r = this.result().risk;
    if (r === 'low') return { color: 'green', label: 'Low risk' };
    if (r === 'medium') return { color: 'gold', label: 'Medium risk' };
    return { color: 'red', label: 'High risk' };
  });

  // Confidence stroke color matches the risk tone for visual consistency.
  protected readonly confidenceColor = computed(() => {
    const c = this.result().confidence;
    if (c >= 75) return 'var(--color-tier-1)';
    if (c >= 50) return 'var(--color-tier-2)';
    return 'var(--color-tier-3)';
  });

  protected onPrint() {
    this.exporter.printSummary();
  }

  protected onDownloadJson() {
    this.exporter.downloadJson(this.state.assessment(), this.result());
  }

  protected onShare() {
    const url = this.exporter.buildShareUrl(this.state.assessment());
    this.exporter.copyToClipboard(url, 'Share link copied');
  }

  protected onBack() {
    this.prev.emit();
  }

  protected onReset() {
    this.reset.emit();
  }
}
