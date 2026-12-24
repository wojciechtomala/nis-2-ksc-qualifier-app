import { example } from '../../testing/examples.utils';
import { SurveyFormHarness } from '../../testing/survey-form.harness';

const { answers: bakery } = example('BAKERY');

describe('adresy stron', () => {
  it.each(['/', '/survey', '/survey/H', '/survey/F2-ICT', '/summary', '/result', '/inny-adres'])(
    'bez odpowiedzi adres %s otwiera pierwszą część',
    async (url) => {
      const form = await SurveyFormHarness.open({ url });

      expect(form.location.path()).toBe('/survey/S');
      expect(form.heading).toBe('Start');
    },
  );

  it('adres dalszej części prowadzi do pierwszej nieuzupełnionej', async () => {
    const form = await SurveyFormHarness.open({ answers: { S3: true }, url: '/survey/H' });

    expect(form.location.path()).toBe('/survey/A');
  });

  it('adres wyniku przed oceną prowadzi do podsumowania', async () => {
    const form = await SurveyFormHarness.open({ answers: bakery, url: '/result' });

    expect(form.location.path()).toBe('/summary');
    expect(document.title).toBe('Podsumowanie | Czy moja firma podlega pod NIS 2 / KSC?');
  });
});
