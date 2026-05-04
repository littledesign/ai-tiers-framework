import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { Question } from '../../core/models/question.model';
import { InfoTooltipComponent } from '../../shared/info-tooltip/info-tooltip.component';

// Reusable card that renders a single decision-tree question with radio
// options. The parent owns the answer state — this component just emits a
// `change` event when the user picks an option.
@Component({
  selector: 'app-question-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NzCardModule, NzRadioModule, FormsModule, InfoTooltipComponent],
  template: `
    <article class="qcard" [attr.aria-labelledby]="'q-' + question().id">
      <header class="qcard__header">
        <span class="qcard__order">Question {{ question().order }}</span>
        <h2 class="qcard__prompt" [id]="'q-' + question().id">
          {{ question().prompt }}
          @for (term of glossaryTerms(); track term.key) {
            <app-info-tooltip [text]="term.value" />
          }
        </h2>
        @if (question().help) {
          <p class="qcard__help">{{ question().help }}</p>
        }
      </header>

      <nz-radio-group
        [ngModel]="value()"
        (ngModelChange)="onChange($event)"
        nzName="q-{{ question().id }}"
        class="qcard__options"
      >
        @for (option of question().options; track option.id) {
          <label nz-radio [nzValue]="option.id" class="qcard__option">
            <span class="qcard__option-label">{{ option.label }}</span>
          </label>
        }
      </nz-radio-group>
    </article>
  `,
  styleUrl: './question-card.component.scss',
})
export class QuestionCardComponent {
  readonly question = input.required<Question>();
  // Currently selected option id, or null if unanswered.
  readonly value = input<string | null>(null);

  readonly change = output<string>();

  // Flatten the glossary map into a list so the template can iterate.
  protected readonly glossaryTerms = computed(() => {
    const g = this.question().glossary ?? {};
    return Object.entries(g).map(([key, value]) => ({ key, value }));
  });

  protected onChange(optionId: string) {
    this.change.emit(optionId);
  }
}
