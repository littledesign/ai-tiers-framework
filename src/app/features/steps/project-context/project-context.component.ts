import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  OnDestroy,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { Subject, takeUntil } from 'rxjs';

import { AssessmentStateService } from '../../../core/services/assessment-state.service';
import { IconComponent } from '../../../shared/icon/icon.component';

// Step 1: collects project metadata. Pure form-fill — does not feed the
// decision engine directly, but powers the live summary header and the
// admin-mode usage records.
@Component({
  selector: 'app-project-context-step',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzCardModule,
    NzFormModule,
    NzInputModule,
    NzRadioModule,
    NzSelectModule,
    NzButtonModule,
    IconComponent,
  ],
  templateUrl: './project-context.component.html',
  styleUrl: './project-context.component.scss',
})
export class ProjectContextStepComponent implements OnDestroy {
  private readonly state = inject(AssessmentStateService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  readonly next = output<void>();

  // Form is the local UI source-of-truth; we mirror changes into the state
  // service so the summary panel and other steps see them in real-time.
  protected readonly form = this.fb.group({
    projectName: ['', [Validators.required, Validators.maxLength(80)]],
    teamName: ['', [Validators.required, Validators.maxLength(80)]],
    isUserFacing: [null as boolean | null, Validators.required],
    isInternalOnly: [null as boolean | null, Validators.required],
    stage: [null as 'exploration' | 'prototype' | 'production' | null, Validators.required],
  });

  constructor() {
    // One-time hydrate from the state service. Avoids stomping the user's
    // freshly-typed values when the effect re-runs.
    const initial = this.state.context();
    this.form.patchValue(initial, { emitEvent: false });

    // Sync form -> state on every change. Marks the field as touched so
    // validation messages appear once the user has interacted.
    this.form.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.state.patchContext({
        projectName: value.projectName ?? '',
        teamName: value.teamName ?? '',
        isUserFacing: value.isUserFacing ?? null,
        isInternalOnly: value.isInternalOnly ?? null,
        stage: value.stage ?? null,
      });
    });

    // Re-sync if the state is reset externally (e.g. "Start over" button).
    effect(() => {
      const ctx = this.state.context();
      const current = this.form.getRawValue();
      const isEmptyState =
        !ctx.projectName && !ctx.teamName && !ctx.stage && ctx.isUserFacing === null;
      const formHasValues = current.projectName || current.teamName || current.stage;
      if (isEmptyState && formHasValues) {
        this.form.reset({}, { emitEvent: false });
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected onContinue() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.next.emit();
  }
}
