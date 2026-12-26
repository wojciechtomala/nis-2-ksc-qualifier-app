import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { DEFENCE_UNIT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Data oceny na urządzeniu z inną strefą czasową', () => {
  test.use({ timezoneId: 'America/New_York', today: '2026-12-22T00:30:00+01:00' });

  test('jest liczona według czasu w Polsce', async ({
    assessmentApi,
    assessmentFlow,
    resultPage,
    summaryPage,
  }) => {
    await assessmentFlow.openSummary(DEFENCE_UNIT);

    const request = assessmentApi.nextRequest();
    await summaryPage.checkResult();

    expect((await request).assessmentDate).toBe('2026-12-22');
    await expect(resultPage.header).toContainText('Data oceny: 22 grudnia 2026 r.');
  });

  test('ogranicza dzień bilansowy do daty w Polsce', async ({ assessmentFlow, surveyPage }) => {
    await assessmentFlow.openPart('H', MACHINE_FACTORY);

    await expect(surveyPage.question('H3').root).toContainText('do 22 grudnia 2026 r.');
  });
});

test.describe('Data urządzenia sprzed nowelizacji ustawy', () => {
  test.use({ today: '2026-04-02T12:00:00+02:00' });

  test('zatrzymuje ankietę i prosi o poprawienie daty', async ({ surveyPage }) => {
    await surveyPage.open();

    await expect(surveyPage.content).toHaveText(
      'Data w tym urządzeniu jest wcześniejsza niż dzień wejścia w życie nowelizacji ustawy. Popraw ją i odśwież stronę.',
    );
  });
});
