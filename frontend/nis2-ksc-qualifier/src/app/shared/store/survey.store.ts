import { Service, computed, effect, linkedSignal, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { isValidDate, surveyState, type Answers, type Report } from 'nis2-ksc-rules-engine';
import { QUESTIONS } from '@shared/constants/questions.constants';
import type { SurveyModel } from '@shared/models/survey.model';
import { surveySchema } from '@shared/store/survey.schema';
import { todayInPoland } from '@shared/utils/dates.utils';
import { emptySurvey, toAnswers } from '@shared/utils/survey-model.utils';
import { splitIntoParts } from '@shared/utils/survey-parts.utils';

@Service()
export class SurveyStore {
  readonly assessmentDate = todayInPoland();

  private readonly model = signal(emptySurvey());
  private readonly given = computed(() => toAnswers(this.model()));

  readonly state = computed(() => surveyState(this.given(), this.assessmentDate));
  readonly form = form(this.model, surveySchema(this.state));
  readonly report = linkedSignal<SurveyModel, Report | null>({
    source: this.model,
    computation: () => null,
  });

  readonly parts = computed(() => splitIntoParts(this.state().questions));
  readonly firstIncomplete = computed(
    () => this.parts().find(({ id }) => this.form[id]().invalid()) ?? null,
  );
  readonly complete = computed(() => this.parts().length > 0 && this.firstIncomplete() === null);
  readonly started = computed(() => this.form().dirty());
  readonly balanceDate = computed(() => {
    const date = this.given()[QUESTIONS.balanceDate];
    return isValidDate(date) ? date : null;
  });

  private readonly size = this.form['H'];

  constructor() {
    let previousDate = this.given()[QUESTIONS.balanceDate];
    effect(() => {
      const date = this.size[QUESTIONS.balanceDate]().value();
      if (date === previousDate) return;
      previousDate = date;
      this.fillEuroRate('');
    });
  }

  isAvailable(part: string): boolean {
    const ids = this.parts().map(({ id }) => id);
    const incomplete = this.firstIncomplete();
    return ids.includes(part) && (!incomplete || ids.indexOf(part) <= ids.indexOf(incomplete.id));
  }

  fillEuroRate(rate: number | ''): void {
    this.size[QUESTIONS.euroRate]().value.set(rate);
  }

  answersToAssess(): Answers {
    const given = this.given();
    return Object.fromEntries(this.state().questions.map(({ key }) => [key, given[key]]));
  }

  clear(): void {
    this.form().reset(emptySurvey());
  }
}
