import { example, withoutPart } from '../../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../../testing/survey-form.harness';

const answers = withoutPart(example('CYBERSECURITY').answers, 'H');

describe('pole daty', () => {
  it.each(['31.12.2025', '31-12-2025', '31/12/2025', '2025-12-31'])(
    'przyjmuje datę zapisaną jako %s',
    async (text) => {
      const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
      await form.type('H3', text);

      expect(form.value('H3')).toBe('2025-12-31');
      expect(await (await form.input('H3')).getValue()).toBe('31.12.2025');
    },
  );

  it('zostawia błędny wpis, także po powrocie do części, i podaje przy nim komunikat', async () => {
    const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
    await form.type('H3', '31.02.2026');
    expect(form.error('H3')).toContain('Data spoza dozwolonego zakresu');

    await form.visit('/survey/A');
    await form.visit('/survey/H');
    expect(await (await form.input('H3')).getValue()).toBe('31.02.2026');
  });
});
