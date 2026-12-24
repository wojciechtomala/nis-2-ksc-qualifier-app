import { TestBed } from '@angular/core/testing';
import { examples, type Answers, type Example } from 'nis2-ksc-rules-engine';
import { vi } from 'vitest';
import { SurveyStore } from '@shared/store/survey.store';

export const TODAY = '2026-12-21';

export function example(id: string): Example {
  const found = examples.find((element) => element.id === id);
  if (found === undefined) throw new Error(`Brak przykładu ${id}`);
  return found;
}

export function withoutPart(answers: Answers, part: string): Answers {
  return Object.fromEntries(Object.entries(answers).filter(([key]) => !key.startsWith(part)));
}

export function prepareBrowser(today = TODAY): void {
  vi.useFakeTimers({ now: new Date(`${today}T12:00:00Z`), toFake: ['Date'] });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
}

export function filledStore(answers: Answers, today = TODAY): SurveyStore {
  prepareBrowser(today);
  const store = TestBed.inject(SurveyStore);
  const seen = new Set<string>();
  const next = () =>
    store
      .parts()
      .flatMap(({ id, questions }) => questions.map(({ key }) => ({ key, part: id })))
      .find(({ key }) => !seen.has(key));
  for (let question = next(); question; question = next()) {
    const { key, part } = question;
    seen.add(key);
    const answer = answers[key];
    if (answer !== undefined) store.form[part][key]().value.set(answer);
    TestBed.tick();
  }
  return store;
}
