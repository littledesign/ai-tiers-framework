import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TIER_BY_ID } from '../../core/config/tiers.config';
import { TierId } from '../../core/models/tier.model';
import { IconComponent } from '../icon/icon.component';

// Compact pill that visually represents a tier. Used in the summary panel,
// admin table, and results header. Color and icon come from tiers.config.ts so
// the badge stays in sync with the rest of the app.
@Component({
  selector: 'app-tier-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <span
      class="badge"
      [class.badge--lg]="size() === 'lg'"
      [style.--tier-color]="tier().color"
      [style.--tier-bg]="tier().bgColor"
      [attr.aria-label]="tier().label + ' — ' + tier().name"
    >
      <span class="badge__icon" aria-hidden="true">
        <app-icon [name]="tier().icon" [size]="size() === 'lg' ? 18 : 14" />
      </span>
      <span class="badge__text">
        <span class="badge__label">{{ tier().label }}</span>
        @if (showName()) {
          <span class="badge__name">{{ tier().name }}</span>
        }
      </span>
    </span>
  `,
  styleUrl: './tier-badge.component.scss',
})
export class TierBadgeComponent {
  readonly tierId = input.required<TierId>();
  readonly size = input<'sm' | 'lg'>('sm');
  readonly showName = input<boolean>(true);

  protected readonly tier = computed(() => TIER_BY_ID[this.tierId()]);
}
