import { CYBERSECURITY_FIRM } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const RATE = {
  date: '2025-12-31',
  rate: 4.25,
  tableDate: '2025-12-31',
  tableNumber: '000/A/NBP/2025',
};

test.describe('Kurs euro z Narodowego Banku Polskiego', () => {
  test.beforeEach(async ({ assessmentFlow, surveyPage }) => {
    await assessmentFlow.openPart('H', CYBERSECURITY_FIRM);
    await surveyPage.answer({ H2: 'Złoty (PLN)' });
  });

  test('można pobrać dopiero po podaniu dnia bilansowego', async ({ surveyPage }) => {
    const { button, message } = surveyPage.nbpRate;
    await expect(button).toBeDisabled();
    await expect(message).toHaveText('Najpierw podaj dzień bilansowy w pytaniu H3.');

    await surveyPage.answer({ H3: '31.12.2025' });

    await expect(button).toBeEnabled();
    await expect(message).toBeEmpty();
  });

  test('wypełnia pytanie H7 i podaje numer tabeli', async ({ nbpRateApi, surveyPage }) => {
    await nbpRateApi.respond(RATE);
    await surveyPage.answer({ H3: '31.12.2025' });

    await surveyPage.nbpRate.button.click();

    await expect(surveyPage.question('H7').input).toHaveValue('4,25');
    await expect(surveyPage.nbpRate.message).toHaveText(
      'Tabela 000/A/NBP/2025 z 31 grudnia 2025 r.',
    );
  });

  test('znika po zmianie dnia bilansowego', async ({ nbpRateApi, surveyPage }) => {
    await nbpRateApi.respond(RATE);
    await surveyPage.answer({ H3: '31.12.2025' });
    await surveyPage.nbpRate.button.click();
    await expect(surveyPage.question('H7').input).toHaveValue('4,25');

    await surveyPage.answer({ H3: '30.06.2026' });

    await expect(surveyPage.question('H7').input).toBeEmpty();
    await expect(surveyPage.nbpRate.message).toBeEmpty();
  });

  test('przy awarii NBP można wpisać ręcznie', async ({ nbpRateApi, surveyPage }) => {
    const error = 'Nie udało się pobrać kursu z NBP. Wpisz kurs ręcznie.';
    await nbpRateApi.fail(error);
    await surveyPage.answer(CYBERSECURITY_FIRM.parts['H'] ?? {});

    await surveyPage.nbpRate.button.click();
    await expect(surveyPage.nbpRate.message).toHaveText(error);
    await surveyPage.next();

    await surveyPage.waitForPart('I');
  });
});
