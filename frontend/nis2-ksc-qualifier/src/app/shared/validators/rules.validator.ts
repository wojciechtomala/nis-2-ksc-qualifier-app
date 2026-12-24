import type { Signal } from '@angular/core';
import type { FieldValidator } from '@angular/forms/signals';
import type { SurveyState } from 'nis2-ksc-rules-engine';

export function rulesValidator(
  state: Signal<SurveyState>,
  key: string | null,
): FieldValidator<unknown> {
  return () => {
    const error = state().errors.find(({ question }) => question === key);
    return error && { kind: error.code, message: error.message };
  };
}
