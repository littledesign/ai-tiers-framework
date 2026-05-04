import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAlertModule } from 'ng-zorro-antd/alert';

import { AssessmentStateService } from '../../../core/services/assessment-state.service';
import { DECISION_QUESTIONS } from '../../../core/config/questions.config';
import { QuestionCardComponent } from '../../question-card/question-card.component';
import { IconComponent } from '../../../shared/icon/icon.component';

// Step 2: walks the user through the four tree questions, dynamically hiding
// any that should be skipped based on prior answers (Q1=no short-circuits to
// Tier 3 and skips Q2-Q4).
@Component({
  selector: 'app-decision-tree-step',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, NzButtonModule, NzAlertModule, QuestionCardComponent, IconComponent],
  templateUrl: './decision-tree.component.html',
  styleUrl: './decision-tree.component.scss',
})
export class DecisionTreeStepComponent {
  private readonly state = inject(AssessmentStateService);

  readonly next = output<void>();
  readonly prev = output<void>();

  // Walk the question list and decide which ones are visible given current
  // answers. Mirrors the engine's `skipIfPreviousAnswerIn` semantics.
  protected readonly visibleQuestions = computed(() => {
    const answers = this.state.decisionAnswers();
    const visible: typeof DECISION_QUESTIONS = [] as never;
    let lastAnswer: string | null = null;

    for (const q of DECISION_QUESTIONS) {
      if (q.skipIfPreviousAnswerIn && lastAnswer && q.skipIfPreviousAnswerIn.includes(lastAnswer)) {
        continue;
      }
      (visible as unknown as typeof DECISION_QUESTIONS[number][]).push(q);
      const a = answers[q.id];
      if (a) lastAnswer = a;
      else break; // stop revealing further questions until this one is answered
    }
    return visible as unknown as typeof DECISION_QUESTIONS[number][];
  });

  // The user can move forward once every visible question has an answer.
  protected readonly canContinue = computed(() => {
    const answers = this.state.decisionAnswers();
    const visible = this.visibleQuestions();
    return visible.every((q) => !!answers[q.id]);
  });

  protected getAnswer(questionId: string): string | null {
    return this.state.decisionAnswers()[questionId] ?? null;
  }

  protected onAnswer(questionId: string, optionId: string) {
    this.state.setDecisionAnswer(questionId, optionId);
  }

  protected onContinue() {
    if (this.canContinue()) this.next.emit();
  }

  protected onBack() {
    this.prev.emit();
  }
}
