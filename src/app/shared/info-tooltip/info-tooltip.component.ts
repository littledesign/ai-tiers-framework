import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzTooltipModule } from 'ng-zorro-antd/tooltip';
import { IconComponent } from '../icon/icon.component';

// Small "?" icon that reveals a definition on hover/focus. Used to demystify
// jargon like "validated research" or "design-system alignment" inline next
// to the term, so we educate the user without cluttering the prompt.
@Component({
  selector: 'app-info-tooltip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzTooltipModule, IconComponent],
  template: `
    <button
      type="button"
      class="info"
      [nz-tooltip]="text()"
      [nzTooltipPlacement]="placement()"
      [attr.aria-label]="'Definition: ' + text()"
    >
      <app-icon name="help-circle" [size]="14" />
    </button>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      .info {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: 0;
        padding: 0;
        margin-left: 4px;
        color: var(--color-ink-500);
        cursor: help;
        line-height: 0;
        border-radius: 50%;
        transition: color 120ms ease;

        &:hover,
        &:focus-visible {
          color: var(--color-brand-500);
        }
      }
    `,
  ],
})
export class InfoTooltipComponent {
  readonly text = input.required<string>();
  readonly placement = input<'top' | 'right' | 'bottom' | 'left'>('top');
}
