import type { TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { Answers } from 'nis2-ksc-rules-engine';
import { example, withoutPart } from '../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../testing/survey-form.harness';

const { answers } = example('CYBERSECURITY');
const { H7: _, ...withoutRate } = answers;

const RATE = {
  date: '2025-12-31',
  rate: 4.2267,
  tableDate: '2025-12-31',
  tableNumber: '252/A/NBP/2025',
};

function openSizePart(given: Answers): Promise<SurveyFormHarness> {
  return SurveyFormHarness.open({ answers: given, url: '/survey/H' });
}

function requestRate({ element, http }: SurveyFormHarness): TestRequest {
  element.querySelector<HTMLButtonElement>('app-nbp-rate-container button')?.click();
  TestBed.tick();
  return http.expectOne('/api/v1/nbp-rate?date=2025-12-31');
}

describe('kurs euro z NBP', () => {
  it('pobiera kurs z dnia bilansowego i wpisuje go do pola', async () => {
    const form = await openSizePart(withoutRate);
    requestRate(form).flush(RATE);
    await form.stable();

    expect(form.value('H7')).toBe(4.2267);
    expect(await (await form.input('H7')).getValue()).toBe('4,2267');
    expect(form.text('.nbp-rate-message')).toBe('Tabela 252/A/NBP/2025 z 31 grudnia 2025 r.');
  });

  it('gdy NBP nie odpowiada, prosi o wpisanie kursu i pozwala spróbować ponownie', async () => {
    const form = await openSizePart(withoutRate);
    requestRate(form).flush(
      { error: 'Wpisz kurs ręcznie.' },
      { status: 502, statusText: 'Bad Gateway' },
    );
    await form.stable();
    expect(form.text('.nbp-rate-message')).toBe('Wpisz kurs ręcznie.');
    expect(form.value('H7')).toBe('');

    requestRate(form).flush(RATE);
    await form.stable();
    expect(form.value('H7')).toBe(4.2267);
  });

  it('pomija odpowiedź dla dnia, który w tym czasie zmieniono', async () => {
    const form = await openSizePart(withoutRate);
    const request = requestRate(form);
    form.store.form['H']['H3']().value.set('2025-06-30');
    await form.stable();

    expect(request.cancelled).toBe(true);
    expect(form.value('H7')).toBe('');
    expect(form.text('.nbp-rate-message')).toBe('');
  });

  it('czeka na dzień bilansowy', async () => {
    const form = await openSizePart({ ...withoutPart(answers, 'H'), H1: 'NO', H2: 'PLN' });

    expect(form.text('.nbp-rate-message')).toContain('Najpierw podaj dzień bilansowy');
    await form.click(/Pobierz kurs/);
    form.http.expectNone(({ url }) => url === '/api/v1/nbp-rate');
  });
});
