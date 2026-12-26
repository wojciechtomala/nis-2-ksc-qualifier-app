import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const RANGES = {
  headcount: 'Podaj liczbę od 0 do 10 000 000. Dozwolone miejsca po przecinku: 1.',
  amount: 'Podaj liczbę od 0 do 10 000 000 000 000. Dozwolone miejsca po przecinku: 2.',
  euroRate: 'Podaj liczbę większą od 0 i nie większą niż 100. Dozwolone miejsca po przecinku: 4.',
};

const INVALID_NUMBERS = [
  { key: 'H4', message: RANGES.headcount, typed: 'dwadzieścia' },
  { key: 'H4', message: RANGES.headcount, typed: '-5' },
  { key: 'H4', message: RANGES.headcount, typed: '12,55' },
  { key: 'H5', message: RANGES.amount, typed: '10 000 000 000 001' },
  { key: 'H6', message: RANGES.amount, typed: '0,123' },
  { key: 'H7', message: RANGES.euroRate, typed: '0' },
  { key: 'H7', message: RANGES.euroRate, typed: '430' },
];

const FORMATTED_NUMBERS = [
  { key: 'H5', shown: /^12\s900\s000$/, typed: '12900000' },
  { key: 'H5', shown: /^12\s500,5$/, typed: '12500.50' },
  { key: 'H7', shown: /^4,2267$/, typed: '4.2267' },
];

test.describe('Liczby w ankiecie', () => {
  test.beforeEach(async ({ assessmentFlow, surveyPage }) => {
    await assessmentFlow.openPart('H', MACHINE_FACTORY);
    await surveyPage.answer({ H2: 'Złoty (PLN)' });
  });

  for (const { key, message, typed } of INVALID_NUMBERS) {
    test(`wartość „${typed}” w pytaniu ${key} jest odrzucana z wyjaśnieniem`, async ({
      surveyPage,
    }) => {
      const { input, messages } = surveyPage.question(key);

      await input.fill(typed);
      await input.blur();

      await expect(messages).toHaveText(message);
      await expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  }

  for (const { key, shown, typed } of FORMATTED_NUMBERS) {
    test(`wartość „${typed}” w pytaniu ${key} ma po wpisaniu polski zapis`, async ({
      surveyPage,
    }) => {
      const { input, messages } = surveyPage.question(key);

      await input.fill(typed);
      await input.blur();

      await expect(input).toHaveValue(shown);
      await expect(messages).toBeEmpty();
    });
  }

  test('jednostka kwot zależy od wybranej waluty', async ({ surveyPage }) => {
    const { root: turnover } = surveyPage.question('H5');
    await expect(turnover).toContainText('zł');

    await surveyPage.answer({ H2: 'Euro (EUR)' });

    await expect(turnover).toContainText('EUR');
  });
});
