import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { RouterLink } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { TIERS } from '../../core/config/tiers.config';
import { IconComponent } from '../../shared/icon/icon.component';
import { AssessmentStateService } from '../../core/services/assessment-state.service';

// Side-by-side reference view of all three tiers. Useful for leadership
// onboarding ("what do these tiers actually mean?") and as a print-friendly
// one-pager. The currently-recommended tier (if any) is highlighted.
@Component({
  selector: 'app-tier-comparison',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NzCardModule,
    NzTagModule,
    NzDividerModule,
    NzButtonModule,
    RouterLink,
    IconComponent,
  ],
  templateUrl: './tier-comparison.component.html',
  styleUrl: './tier-comparison.component.scss',
})
export class TierComparisonComponent {
  private readonly state = inject(AssessmentStateService);

  protected readonly tiers = TIERS;

  // The active tier (if the user has completed an assessment in this session)
  // gets a subtle highlight. Returns null if no assessment is available.
  protected readonly activeTierId = computed(() => this.state.result()?.tier ?? null);
}
