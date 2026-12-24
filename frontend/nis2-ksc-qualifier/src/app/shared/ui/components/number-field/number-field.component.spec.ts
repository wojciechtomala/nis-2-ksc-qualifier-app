import { example, withoutPart } from '../../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../../testing/survey-form.harness';

const answers = { ...withoutPart(example('CYBERSECURITY').answers, 'H'), H1: 'NO', H2: 'PLN' };

const spaces = (text: string) => text.replace(/\s/g, ' ');

describe('pole liczbowe', () => {
  it('przyjmuje i pokazuje liczby w polskim zapisie, z jednostką', async () => {
    const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
    await form.type('H5', '12 900 000,50');

    expect(form.value('H5')).toBe(12900000.5);
    expect(spaces(await (await form.input('H5')).getValue())).toBe('12 900 000,5');
    expect(form.unit('H5')).toBe('zł');

    await form.answer('H2', 'EUR');
    expect(form.unit('H5')).toBe('EUR');
  });

  it('zostawia błędny wpis, także po powrocie do części, i podaje przy nim komunikat', async () => {
    const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
    await form.type('H4', 'dwadzieścia');
    expect(form.error('H4')).toContain('Podaj liczbę');

    await form.visit('/survey/A');
    await form.visit('/survey/H');
    expect(await (await form.input('H4')).getValue()).toBe('dwadzieścia');
    expect(form.error('H4')).toContain('Podaj liczbę');
  });

  it('nie pokazuje błędu przed pierwszą odpowiedzią', async () => {
    const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
    await (await form.input('H4')).blur();

    expect(form.error('H4')).toBe('');
  });
});
