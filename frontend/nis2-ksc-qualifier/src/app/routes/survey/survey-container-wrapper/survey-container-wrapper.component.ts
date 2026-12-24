import { Component, computed, inject, input } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { definitions, type VisibleQuestion } from 'nis2-ksc-rules-engine';
import { PATHS } from '@shared/constants/paths.constants';
import { QUESTIONS } from '@shared/constants/questions.constants';
import type { QuestionItem } from '@shared/models/question-item.model';
import { SurveyNavigationService } from '@shared/services/survey-navigation.service';
import { SurveyStore } from '@shared/store/survey.store';
import { NoticeContainerComponent } from '@shared/ui/components/notice-container/notice-container.component';
import { changesAnswer } from '@shared/utils/survey-parts.utils';
import { unitOf } from '@shared/utils/units.utils';
import { SurveyContainerComponent } from '../survey-container/survey-container.component';

@Component({
  imports: [NoticeContainerComponent, SurveyContainerComponent],
  selector: 'app-survey-container-wrapper',
  templateUrl: './survey-container-wrapper.component.html',
})
export class SurveyContainerWrapperComponent {
  private readonly navigation = inject(SurveyNavigationService);
  protected readonly store = inject(SurveyStore);

  readonly part = input.required<string>();

  protected readonly current = computed(() =>
    this.store.parts().find(({ id }) => id === this.part()),
  );
  protected readonly items = computed(
    () => this.current()?.questions.map((question) => this.questionItem(question)) ?? [],
  );
  protected readonly corrections = computed(() => {
    const part = this.current();
    return this.store
      .state()
      .corrections.filter(({ question }) => part && changesAnswer(part, question))
      .map(({ message }) => message);
  });

  protected async next(): Promise<void> {
    await submit(this.store.form[this.part()], {
      action: async () => {
        await this.navigation.next();
      },
      onInvalid: (part) => part().errorSummary()[0]?.fieldTree().focusBoundControl(),
    });
  }

  protected back(): void {
    void this.navigation.back();
  }

  protected openSummary(): void {
    void this.navigation.open(PATHS.summary);
  }

  private questionItem(question: VisibleQuestion): QuestionItem {
    const { answers, categoryFromData, corrections, warnings } = this.store.state();
    const { id, key } = question;
    const category = definitions.messages.categories.find(({ id }) => id === categoryFromData);
    return {
      question,
      field: this.store.form[this.part()][key],
      correctedAnswer: corrections.find((correction) => correction.question === key)?.to ?? null,
      sizeCategory: id === QUESTIONS.previousSize ? (category?.label ?? null) : null,
      unit: unitOf(id, answers[QUESTIONS.currency]),
      warnings: warnings
        .filter((warning) => warning.question === key)
        .map(({ message }) => message),
    };
  }
}
