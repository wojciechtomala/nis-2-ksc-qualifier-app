import { SECTORS } from '@shared/constants/sectors.constants';
import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { WATERWORKS } from '@shared/data/companies/public-entities.data';
import { expect, test } from '@shared/fixtures/app.fixture';
import { company } from '@shared/utils/company.utils';

const FACTORY_WITH_OLD_STATEMENT = company({
  ...MACHINE_FACTORY,
  parts: { ...MACHINE_FACTORY.parts, H: { ...MACHINE_FACTORY.parts['H'], H3: '31.12.2024' } },
});

test.describe('Podsumowanie odpowiedzi', () => {
  test('pokazuje odpowiedzi z jednostkami i polskim zapisem dat', async ({
    assessmentFlow,
    summaryPage,
  }) => {
    await assessmentFlow.openSummary(MACHINE_FACTORY);

    await expect(summaryPage.item('Start').answers).toHaveText([
      'Fabryka Maszyn Demo sp. z o.o.',
      'Nie podano',
      'Potwierdzono',
    ]);
    await expect(summaryPage.item('Wielkość i grupa kapitałowa').answers).toHaveText([
      'Nie',
      'Euro (EUR)',
      '31 grudnia 2025 r.',
      '120 RJR',
      '25 000 000 EUR',
      '20 000 000 EUR',
      'Taki sam jak kategoria obliczona z podanych danych',
    ]);
  });

  test('pokazuje wszystkie wybrane sektory', async ({ assessmentFlow, summaryPage }) => {
    await assessmentFlow.openSummary(WATERWORKS);

    await expect(summaryPage.item('Działalność: Sektory').answers).toHaveText([
      SECTORS.water,
      SECTORS.sewage,
    ]);
  });

  test('powtarza ostrzeżenie o starym sprawozdaniu', async ({ assessmentFlow, summaryPage }) => {
    await assessmentFlow.openSummary(FACTORY_WITH_OLD_STATEMENT);

    await expect(summaryPage.item('Wielkość i grupa kapitałowa').answers).toContainText([
      'Czy to na pewno ostatnie sprawozdanie finansowe?',
    ]);
    await expect(summaryPage.checkButton).toBeEnabled();
  });

  test('pozwala zmienić odpowiedź i od razu wrócić', async ({
    assessmentFlow,
    summaryPage,
    surveyPage,
  }) => {
    const size = summaryPage.item('Wielkość i grupa kapitałowa');
    await assessmentFlow.openSummary(MACHINE_FACTORY);

    await size.changeButton.click();
    await surveyPage.waitForPart('H');
    await surveyPage.answer({ H4: '130' });
    await surveyPage.summaryButton.click();

    await summaryPage.waitForOpen();
    await expect(size.answers).toContainText(['130 RJR']);
  });

  test('po zmianie, która wymaga nowych odpowiedzi, wraca dopiero po ich podaniu', async ({
    assessmentFlow,
    summaryPage,
    surveyPage,
  }) => {
    await assessmentFlow.openSummary(MACHINE_FACTORY);
    await summaryPage.item('Informacje uzupełniające').changeButton.click();
    await expect(surveyPage.summaryButton).toBeVisible();

    await surveyPage.answer({ I2: 'Od późniejszego dnia' });
    await expect(surveyPage.summaryButton).toBeHidden();
    await surveyPage.next();
    await expect(surveyPage.question('I3').messages).toHaveText('Podaj datę spełnienia warunków.');

    await surveyPage.answer({ I3: '01.08.2026' });
    await surveyPage.next();
    await summaryPage.waitForOpen();
  });

  test('„Wstecz” wraca do ostatniej części ankiety', async ({
    assessmentFlow,
    summaryPage,
    surveyPage,
  }) => {
    await assessmentFlow.openSummary(MACHINE_FACTORY);

    await summaryPage.backButton.click();

    await expect(surveyPage.heading).toHaveText('Informacje uzupełniające');
  });
});
