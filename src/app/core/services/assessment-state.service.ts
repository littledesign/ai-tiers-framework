import { computed, inject, Injectable, signal } from '@angular/core';
import {
  Assessment,
  AssessmentResult,
  DecisionAnswers,
  GuardrailAnswers,
  ProjectContext,
} from '../models/assessment.model';
import { DecisionEngineService } from './decision-engine.service';
import { UsageTrackerService } from './usage-tracker.service';

const STORAGE_KEY = 'ai-tiers-framework:in-progress';

const EMPTY_CONTEXT: ProjectContext = {
  projectName: '',
  teamName: '',
  isUserFacing: null,
  isInternalOnly: null,
  stage: null,
};

// Single source of truth for the live assessment. Uses signals so any consumer
// (summary panel, results page, sticky preview) re-renders automatically when
// answers change. Persistence is opt-in via `persist()` — saved to localStorage
// so a refresh doesn't lose progress.
@Injectable({ providedIn: 'root' })
export class AssessmentStateService {
  private readonly engine = inject(DecisionEngineService);
  private readonly tracker = inject(UsageTrackerService);

  // Step 0..3. Index matches the ng-zorro stepper.
  private readonly _currentStep = signal<number>(0);
  readonly currentStep = this._currentStep.asReadonly();

  private readonly _context = signal<ProjectContext>({ ...EMPTY_CONTEXT });
  readonly context = this._context.asReadonly();

  private readonly _decisionAnswers = signal<DecisionAnswers>({});
  readonly decisionAnswers = this._decisionAnswers.asReadonly();

  private readonly _guardrailAnswers = signal<GuardrailAnswers>({});
  readonly guardrailAnswers = this._guardrailAnswers.asReadonly();

  // Derived: the full assessment payload as the engine sees it.
  readonly assessment = computed<Assessment>(() => ({
    context: this._context(),
    decisionAnswers: this._decisionAnswers(),
    guardrailAnswers: this._guardrailAnswers(),
  }));

  // Live preview of the current recommendation. Re-evaluates on every change
  // — fast because the engine is a pure function with no IO.
  readonly result = computed<AssessmentResult>(() => this.engine.evaluate(this.assessment()));

  // True only when the user has answered enough decision-tree questions for
  // the engine output to be meaningful. Used to gate the live summary.
  readonly hasMeaningfulAnswers = computed(() => {
    const answers = this._decisionAnswers();
    return Object.keys(answers).length > 0;
  });

  constructor() {
    this.restoreFromStorage();
  }

  // ==========================================================================
  // Step navigation
  // ==========================================================================

  goToStep(step: number) {
    const clamped = Math.max(0, Math.min(3, step));
    this._currentStep.set(clamped);
    this.persist();
  }

  nextStep() {
    if (this._currentStep() < 3) {
      this._currentStep.update((s) => s + 1);
      this.persist();
    }
    // Reaching the final step records the assessment for the admin view.
    if (this._currentStep() === 3) {
      this.tracker.record(this._context(), this.result());
    }
  }

  prevStep() {
    if (this._currentStep() > 0) {
      this._currentStep.update((s) => s - 1);
      this.persist();
    }
  }

  // ==========================================================================
  // Answer setters — granular so component forms can patch one field at a time
  // ==========================================================================

  patchContext(patch: Partial<ProjectContext>) {
    this._context.update((c) => ({ ...c, ...patch }));
    this.persist();
  }

  setDecisionAnswer(questionId: string, optionId: string) {
    this._decisionAnswers.update((a) => ({ ...a, [questionId]: optionId }));
    this.persist();
  }

  setGuardrailAnswer(itemId: string, value: boolean) {
    this._guardrailAnswers.update((a) => ({ ...a, [itemId]: value }));
    this.persist();
  }

  // ==========================================================================
  // Reset / load
  // ==========================================================================

  reset() {
    this._currentStep.set(0);
    this._context.set({ ...EMPTY_CONTEXT });
    this._decisionAnswers.set({});
    this._guardrailAnswers.set({});
    this.clearStorage();
  }

  /**
   * Hydrate from an externally-supplied assessment (used by URL share links).
   * Skips persistence to avoid clobbering the originator's link.
   */
  loadFrom(assessment: Partial<Assessment>) {
    if (assessment.context) this._context.set({ ...EMPTY_CONTEXT, ...assessment.context });
    if (assessment.decisionAnswers) this._decisionAnswers.set({ ...assessment.decisionAnswers });
    if (assessment.guardrailAnswers)
      this._guardrailAnswers.set({ ...assessment.guardrailAnswers });
    this._currentStep.set(3); // jump to results when loading a shared link
  }

  // ==========================================================================
  // Persistence — guarded for SSR / disabled storage
  // ==========================================================================

  private persist() {
    if (typeof localStorage === 'undefined') return;
    try {
      const payload = {
        currentStep: this._currentStep(),
        assessment: this.assessment(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage may be full or disabled; fail silently to keep the app usable.
    }
  }

  private restoreFromStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        currentStep?: number;
        assessment?: Partial<Assessment>;
      };
      if (typeof parsed.currentStep === 'number') this._currentStep.set(parsed.currentStep);
      if (parsed.assessment) {
        if (parsed.assessment.context) this._context.set({ ...EMPTY_CONTEXT, ...parsed.assessment.context });
        if (parsed.assessment.decisionAnswers)
          this._decisionAnswers.set({ ...parsed.assessment.decisionAnswers });
        if (parsed.assessment.guardrailAnswers)
          this._guardrailAnswers.set({ ...parsed.assessment.guardrailAnswers });
      }
    } catch {
      // Corrupt payload — discard and start fresh.
      this.clearStorage();
    }
  }

  private clearStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}
