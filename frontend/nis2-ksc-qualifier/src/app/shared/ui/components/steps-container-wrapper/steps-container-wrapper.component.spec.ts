import { example } from '../../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../../testing/survey-form.harness';

function steps({ element }: SurveyFormHarness): string[] {
  const buttons = element.querySelectorAll<HTMLButtonElement>('button.steps-list-item');
  return [...buttons].map(({ classList, disabled }, index) => {
    const mark = 'SABCDEFGHIJ'[index] ?? 'koniec';
    return `${mark} ${classList[1]}${disabled ? '' : ', dostępny'}`;
  });
}

describe('lista części formularza', () => {
  it('oznacza części uzupełnione, pominięte i jeszcze nieosiągnięte', async () => {
    const { H4: _, ...withoutHeadcount } = example('WATERWORKS').answers;
    const form = await SurveyFormHarness.open({ answers: withoutHeadcount });

    expect(steps(form)).toEqual([
      'S current, dostępny',
      'A done, dostępny',
      'B done, dostępny',
      'C done, dostępny',
      'D done, dostępny',
      'E skipped',
      'F done, dostępny',
      'G skipped',
      'H upcoming, dostępny',
      'I upcoming',
      'J upcoming',
      'koniec upcoming',
      'koniec upcoming',
    ]);
  });

  it('w bieżącym bloku pokazuje jego części i pozwala do nich przejść', async () => {
    const { answers } = example('CYBERSECURITY');
    const form = await SurveyFormHarness.open({ answers, url: '/survey/F' });
    const parts = form.element.querySelectorAll<HTMLButtonElement>('.step-parts-list-item');
    expect([...parts].map(({ textContent }) => textContent.trim())).toEqual([
      'Sektory',
      'Zarządzanie usługami ICT',
      'Pytania kontrolne',
    ]);

    parts[1]?.click();
    await form.stable();
    expect(form.location.path()).toBe('/survey/F2-ICT');
  });

  it('liczy odpowiedzi „nie wiem” w pytaniach o status', async () => {
    const { answers } = example('UNCERTAIN_WATERWORKS');
    const form = await SurveyFormHarness.open({ answers, url: '/summary' });

    expect(form.text('.steps-dont-know')).toMatch(/: 1 z \d+$/);
  });
});
