import { APP_NAME } from '@shared/constants/app.constants';
import { BANK, CYBERSECURITY_FIRM } from '@shared/data/companies/enterprises.data';
import { DEFENCE_UNIT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const UNAVAILABLE_ADDRESSES = ['/survey/H', '/survey/F2-ICT', '/summary', '/result', '/nieznany'];

const PART_TITLES: Record<string, string> = {
  S: 'Start',
  A: 'Wyłączenia ustawowe',
  B: 'Decyzje organów i statusy szczególne',
  C: 'Charakter podmiotu',
  E: 'Zakres terytorialny',
  F: 'Działalność: Sektory',
  'F2-ICT': 'Działalność: Zarządzanie usługami ICT',
  F3: 'Działalność: Pytania kontrolne',
  G: 'Główne miejsce prowadzenia działalności',
  H: 'Wielkość i grupa kapitałowa',
  I: 'Informacje uzupełniające',
};

test.describe('Poruszanie się po ankiecie', () => {
  test('ankieta zaczyna się od części „Start”, a dalsze kroki są zablokowane', async ({
    steps,
    surveyPage,
  }) => {
    await surveyPage.open();

    await surveyPage.waitForPart('S');
    await expect(surveyPage.heading).toHaveText('Start');
    await expect(surveyPage.backButton).toBeHidden();
    await expect(steps.current).toHaveText(['S Start']);
    await expect(steps.disabled).toHaveCount(12);
    await expect(steps.progress).toHaveAttribute('aria-valuenow', '0');
  });

  for (const address of UNAVAILABLE_ADDRESSES) {
    test(`adres ${address} przed wypełnieniem ankiety otwiera pierwszą część`, async ({
      surveyPage,
    }) => {
      await surveyPage.open(address);

      await surveyPage.waitForPart('S');
      await expect(surveyPage.heading).toHaveText('Start');
    });
  }

  test('„Wstecz” i „Dalej” zachowują odpowiedzi', async ({ assessmentFlow, surveyPage }) => {
    await assessmentFlow.openPart('C', BANK);

    await surveyPage.backButton.click();
    await surveyPage.waitForPart('B');
    await expect(surveyPage.question('B1').option('Nie')).toBeChecked();

    await surveyPage.next();
    await surveyPage.waitForPart('C');
  });

  test('przyciski przeglądarki zachowują odpowiedzi', async ({
    assessmentFlow,
    page,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('C', BANK);

    await page.goBack();
    await page.goBack();
    await surveyPage.waitForPart('A');
    await expect(surveyPage.question('A1').option('Żadna z powyższych')).toBeChecked();

    await page.goForward();
    await surveyPage.waitForPart('B');
    await expect(surveyPage.question('B4').option('Nie')).toBeChecked();
  });

  test('lista kroków otwiera wypełnione części', async ({ assessmentFlow, steps, surveyPage }) => {
    await assessmentFlow.openPart('C', BANK);
    await expect(steps.step('Zakres terytorialny')).toBeDisabled();

    await steps.step('Wyłączenia ustawowe').click();
    await surveyPage.waitForPart('A');

    await steps.step('Charakter podmiotu').click();
    await surveyPage.waitForPart('C');
  });

  test('każda część ma własny tytuł karty przeglądarki', async ({ assessmentFlow, page }) => {
    await assessmentFlow.openSummary(CYBERSECURITY_FIRM, (part) =>
      expect(page).toHaveTitle(`${PART_TITLES[part]} | ${APP_NAME}`),
    );

    await expect(page).toHaveTitle(`Podsumowanie | ${APP_NAME}`);
  });

  test('części bez pytań dla danej firmy mają dopisek „nie dotyczy”', async ({
    assessmentFlow,
    steps,
  }) => {
    await assessmentFlow.openSummary(BANK);

    await expect(steps.skipped).toHaveText([
      /Podmioty publiczne/,
      /Główne miejsce prowadzenia działalności/,
      /Ryzyko uznania decyzją organu/,
    ]);
  });

  test('pasek postępu dochodzi do końca razem z wynikiem', async ({ assessmentFlow, steps }) => {
    await assessmentFlow.openResult(DEFENCE_UNIT);

    await expect(steps.current).toHaveText(['Wynik']);
    await expect(steps.progress).toHaveAttribute('aria-valuenow', '100');
  });
});
