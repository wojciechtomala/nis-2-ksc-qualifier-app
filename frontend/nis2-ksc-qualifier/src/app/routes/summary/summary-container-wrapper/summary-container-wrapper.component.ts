import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { submit } from '@angular/forms/signals';
import type { VisibleQuestion } from 'nis2-ksc-rules-engine';
import { firstValueFrom } from 'rxjs';
import { PATHS } from '@shared/constants/paths.constants';
import { QUESTIONS } from '@shared/constants/questions.constants';
import type { SummaryAnswer, SummaryItem } from '@shared/models/summary-item.model';
import { AssessmentService } from '@shared/services/assessment.service';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { SurveyStore } from '@shared/store/survey.store';
import { pathTo } from '@shared/utils/paths.utils';
import { unitOf } from '@shared/utils/units.utils';
import { SummaryContainerComponent } from '../summary-container/summary-container.component';

@Component({
  imports: [SummaryContainerComponent],
  selector: 'app-summary-container-wrapper',
  templateUrl: './summary-container-wrapper.component.html',
})
export class SummaryContainerWrapperComponent {
  private readonly assessment = inject(AssessmentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly navigation = inject(SurveyNavigationService);
  protected readonly store = inject(SurveyStore);

  protected readonly failure = signal('');
  protected readonly items = computed<SummaryItem[]>(() =>
    this.store.parts().map(({ block, id, questions, title }) => ({
      path: pathTo(id),
      mark: block.id,
      name: title ? `${block.name}: ${title}` : block.name,
      answers: questions.map((question) => this.summaryAnswer(question)),
    })),
  );

  protected async assess(): Promise<void> {
    this.failure.set('');
    await submit(this.store.form, async () => {
      try {
        await this.showResult();
      } catch (error) {
        this.failure.set((error as Error).message);
      }
    });
  }

  protected back(): void {
    void this.navigation.back();
  }

  private async showResult(): Promise<void> {
    const report = await firstValueFrom(
      this.assessment
        .assess(this.store.answersToAssess(), this.store.assessmentDate)
        .pipe(takeUntilDestroyed(this.destroyRef)),
      { defaultValue: null },
    );
    if (report === null) return;
    this.store.report.set(report);
    await this.navigation.open(PATHS.result);
  }

  private summaryAnswer(question: VisibleQuestion): SummaryAnswer {
    const { answers, warnings } = this.store.state();
    return {
      question,
      answer: answers[question.key],
      unit: unitOf(question.id, answers[QUESTIONS.currency]),
      warnings: warnings.filter(({ question: key }) => key === question.key).map((w) => w.message),
    };
  }
}
