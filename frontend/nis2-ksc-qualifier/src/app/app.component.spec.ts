import { RULES_VERSION, assess, definitions, examples } from 'nis2-ksc-rules-engine';
import { PATHS } from '@shared/constants/paths.constants';
import { TODAY, example } from '../testing/examples.utils';
import { SurveyFormHarness } from '../testing/survey-form.harness';

const { answers: bakery } = example('BAKERY');

function leavePage(): boolean {
  return window.dispatchEvent(new Event('beforeunload', { cancelable: true }));
}

describe('formularz', () => {
  it.each(examples)('$name: od pierwszego pytania do wyniku', async ({ answers, status }) => {
    const form = await SurveyFormHarness.open();
    await form.goTo(PATHS.summary, answers);
    await form.click(/Sprawdź wynik/);

    const { body, flush } = form.expectAssessment();
    expect(body).toEqual({ rulesVersion: RULES_VERSION, assessmentDate: TODAY, answers });

    await flush(assess(answers, TODAY));
    const label = definitions.messages.statuses.find(({ id }) => id === status)?.label;
    expect(form.heading).toBe(label);
    expect(form.location.path()).toBe('/result');
  });

  it('po przejściu dalej zmienia adres i tytuł strony oraz przenosi fokus na nagłówek', async () => {
    const form = await SurveyFormHarness.open();
    expect(document.activeElement).toBe(document.body);

    await form.goTo('A', bakery);
    expect(form.location.path()).toBe('/survey/A');
    expect(document.title).toBe('Wyłączenia ustawowe | Czy moja firma podlega pod NIS 2 / KSC?');
    expect(form.heading).toBe('Wyłączenia ustawowe');
    expect(document.activeElement).toBe(form.element.querySelector('main h2'));
  });

  it('przycisk Wstecz w przeglądarce wraca do poprzedniej części', async () => {
    const form = await SurveyFormHarness.open();
    await form.goTo('B', bakery);
    await form.goBack();

    expect(form.heading).toBe('Wyłączenia ustawowe');
    expect(form.value('A1')).toBe('NONE_OF_THESE');
  });

  it('ostrzega przed zamknięciem strony dopiero wtedy, gdy są odpowiedzi', async () => {
    const form = await SurveyFormHarness.open();
    expect(leavePage()).toBe(true);

    await form.answer('S3', true);
    expect(leavePage()).toBe(false);
  });

  it('wyjaśnia, dlaczego nie ma pytań, gdy data w urządzeniu jest zbyt wczesna', async () => {
    const form = await SurveyFormHarness.open({ today: '2026-01-10' });

    expect(form.text('main')).toContain('Data w tym urządzeniu jest wcześniejsza');
  });
});
