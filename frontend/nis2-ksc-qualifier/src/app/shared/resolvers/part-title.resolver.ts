import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { SurveyStore } from '@shared/store/survey.store';

export const partTitleResolver: ResolveFn<string> = ({ paramMap }) => {
  const part = inject(SurveyStore)
    .parts()
    .find(({ id }) => id === paramMap.get('part'));
  return [part?.block.name, part?.title].filter(Boolean).join(': ');
};
