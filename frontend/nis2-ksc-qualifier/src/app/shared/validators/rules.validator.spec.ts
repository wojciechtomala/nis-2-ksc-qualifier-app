import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, validate } from '@angular/forms/signals';
import { surveyState, type Answer } from 'nis2-ksc-rules-engine';
import { TODAY, example } from '../../../testing/examples.utils';
import { rulesValidator } from './rules.validator';

describe('walidator reguł', () => {
  it('przy polu podaje komunikat z silnika reguł do czasu poprawienia odpowiedzi', () => {
    const model = signal<Record<string, Answer>>({
      ...example('CYBERSECURITY').answers,
      H4: 'dwadzieścia',
    });
    const state = computed(() => surveyState(model(), TODAY));
    const { H4: headcount } = TestBed.runInInjectionContext(() =>
      form(model, (survey) => validate(survey['H4'], rulesValidator(state, 'H4'))),
    );
    expect(headcount().errors()[0]?.message).toContain('Podaj liczbę');

    headcount().value.set(20);
    expect(headcount().valid()).toBe(true);
  });
});
