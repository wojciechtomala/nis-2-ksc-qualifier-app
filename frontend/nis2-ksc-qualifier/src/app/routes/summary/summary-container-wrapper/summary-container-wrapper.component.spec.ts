import { assess } from 'nis2-ksc-rules-engine';
import { TODAY, example } from '../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../testing/survey-form.harness';

const { answers: waterworks } = example('WATERWORKS');
const { answers: bakery } = example('BAKERY');

const url = '/summary';

describe('podsumowanie', () => {
  it('pokazuje odpowiedzi słowami, z jednostkami i datą', async () => {
    const form = await SurveyFormHarness.open({ answers: waterworks, url });

    const text = form.text('app-summary-container');
    expect(text).toContain('Zaopatrzenie w wodę pitną');
    expect(text).toContain('31 grudnia 2025 r.');
    expect(text).toContain('260 RJR');
    expect(text).toContain('60 000 000 EUR');
  });

  it('pozwala zmienić odpowiedź i od razu wrócić', async () => {
    const form = await SurveyFormHarness.open({ answers: bakery, url });
    await form.click(/^Zmień$/);
    expect(form.heading).toBe('Start');

    await form.type('S1', 'Piekarnia Przykładowa');
    await form.click('Wróć do podsumowania');
    expect(form.text('app-summary-container')).toContain('Piekarnia Przykładowa');
  });

  it('nazwa i opis zostają w przeglądarce, a nazwa trafia na ekran wyniku', async () => {
    const confidential = { S1: 'Piekarnia Przykładowa', S2: 'Wypiek i sprzedaż pieczywa' };
    const form = await SurveyFormHarness.open({ answers: { ...bakery, ...confidential }, url });
    await form.click(/Sprawdź wynik/);

    const { body, flush } = form.expectAssessment();
    expect(body.answers).toEqual(bakery);

    await flush(assess(bakery, TODAY));
    expect(form.text('app-status-container')).toContain('Piekarnia Przykładowa');
  });

  it('po błędzie serwera pokazuje komunikat i pozwala spróbować ponownie', async () => {
    const form = await SurveyFormHarness.open({ answers: bakery, url });
    await form.click(/Sprawdź wynik/);
    await form
      .expectAssessment()
      .flush({ error: 'Zbyt wiele zapytań.' }, { status: 429, statusText: 'Too Many Requests' });
    expect(form.text('.sheet-error')).toBe('Zbyt wiele zapytań.');

    await form.click(/Sprawdź wynik/);
    await form.expectAssessment().flush(assess(bakery, TODAY));
    expect(form.heading).toBe('Nie podlega ustawie');
  });

  it('wyjście z podsumowania przerywa oczekiwanie na wynik', async () => {
    const form = await SurveyFormHarness.open({ answers: bakery, url });
    await form.click(/Sprawdź wynik/);
    const { cancelled } = form.expectAssessment();
    await form.visit('/survey/A');

    expect(cancelled()).toBe(true);
    expect(form.heading).toBe('Wyłączenia ustawowe');
  });

  it('nie wysyła ankiety, w której jest za dużo odpowiedzi „nie wiem”', async () => {
    const unknown = { B1: 'DONT_KNOW', B3: 'DONT_KNOW', B4: 'DONT_KNOW', C1: 'DONT_KNOW' };
    const answers = { ...waterworks, ...unknown, D6: 'DONT_KNOW' };
    const form = await SurveyFormHarness.open({ answers, url });
    await form.click(/Sprawdź wynik/);

    expect(form.text('app-sheet-header-container')).toContain('Za dużo odpowiedzi „nie wiem”');
    form.http.expectNone('/api/v1/assessment');
  });
});
