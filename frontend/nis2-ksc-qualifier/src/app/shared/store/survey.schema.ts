import type { Signal } from '@angular/core';
import { disabled, hidden, validate, type SchemaFn } from '@angular/forms/signals';
import type { SurveyState } from 'nis2-ksc-rules-engine';
import type { SurveyModel } from '@shared/models/survey.model';
import { emptySurvey } from '@shared/utils/survey-model.utils';
import { rulesValidator } from '@shared/validators/rules.validator';

export function surveySchema(state: Signal<SurveyState>): SchemaFn<SurveyModel> {
  return (survey) => {
    validate(survey, rulesValidator(state, null));
    for (const [part, answers] of Object.entries(emptySurvey())) {
      for (const key of Object.keys(answers)) {
        const field = survey[part][key];
        validate(field, rulesValidator(state, key));
        hidden(field, { when: () => !state().questions.some((question) => question.key === key) });
        disabled(field, {
          when: () =>
            state().corrections.find(({ question }) => question === key)?.message ?? false,
        });
      }
    }
  };
}
