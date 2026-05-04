import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzButtonModule } from 'ng-zorro-antd/button';

import { AssessmentStateService } from '../../core/services/assessment-state.service';
import { ProjectContextStepComponent } from '../steps/project-context/project-context.component';
import { DecisionTreeStepComponent } from '../steps/decision-tree/decision-tree.component';
import { GuardrailsStepComponent } from '../steps/guardrails/guardrails.component';
import { ResultsStepComponent } from '../steps/results/results.component';
import { SummaryPanelComponent } from '../summary-panel/summary-panel.component';
import { IconComponent } from '../../shared/icon/icon.component';

// Top-level page that orchestrates the 4-step assessment flow. It owns the
// stepper UI and the two-column responsive layout (form left, sticky summary
// right). All actual question logic lives in the per-step child components.
@Component({
  selector: 'app-assessment',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    NzCardModule,
    NzStepsModule,
    NzButtonModule,
    ProjectContextStepComponent,
    DecisionTreeStepComponent,
    GuardrailsStepComponent,
    ResultsStepComponent,
    SummaryPanelComponent,
    IconComponent,
  ],
  templateUrl: './assessment.component.html',
  styleUrl: './assessment.component.scss',
})
export class AssessmentComponent {
  protected readonly state = inject(AssessmentStateService);

  // Stepper config — single source of truth for step labels & icons. Order
  // matches the 4 steps defined in the build plan.
  protected readonly steps = [
    { title: 'Project context', icon: 'file-text' },
    { title: 'Decision tree', icon: 'layers' },
    { title: 'Guardrails', icon: 'shield-check' },
    { title: 'Result', icon: 'flag' },
  ];

  protected readonly currentStep = this.state.currentStep;

  // A step is "complete" once the user has moved past it. This drives the
  // green check icons in the stepper.
  protected readonly stepStatus = computed(() => {
    const current = this.currentStep();
    return this.steps.map((_, i) => {
      if (i < current) return 'finish';
      if (i === current) return 'process';
      return 'wait';
    });
  });

  protected onNext() {
    this.state.nextStep();
  }

  protected onPrev() {
    this.state.prevStep();
  }

  protected onReset() {
    this.state.reset();
  }
}
