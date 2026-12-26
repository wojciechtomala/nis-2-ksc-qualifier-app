import { BANK } from '@shared/data/companies/enterprises.data';
import { WATERWORKS } from '@shared/data/companies/public-entities.data';
import { UNCERTAIN_WATERWORKS } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';
import { hiddenWidth } from '@shared/utils/layout.utils';

const NARROW_SCREEN = { height: 640, width: 320 };

test.describe('Ankieta na telefonie', () => {
  test('prowadzi od pytań do wyniku', async ({ assessmentFlow, resultPage }) => {
    await assessmentFlow.openResult(BANK);

    await expect(resultPage.status).toHaveText(BANK.result.status);
  });

  test('zamiast listy kroków pokazuje nazwę bieżącej części', async ({ steps, surveyPage }) => {
    await surveyPage.open();
    await expect(steps.currentName).toHaveText('Start');
    await expect(steps.step('Start')).toBeHidden();

    await surveyPage.answer({ S3: true });
    await surveyPage.next();

    await expect(steps.currentName).toHaveText('Wyłączenia ustawowe');
  });

  for (const company of [WATERWORKS, UNCERTAIN_WATERWORKS]) {
    test(`mieści się na ekranie o szerokości ${NARROW_SCREEN.width} px (${company.name})`, async ({
      assessmentFlow,
      page,
      resultPage,
      summaryPage,
    }) => {
      await page.setViewportSize(NARROW_SCREEN);

      await assessmentFlow.openSummary(company, async (part) =>
        expect(await hiddenWidth(page), `Część ${part}`).toBe(0),
      );
      expect(await hiddenWidth(page), 'Podsumowanie').toBe(0);

      await summaryPage.checkResult();
      await resultPage.waitForOpen();
      expect(await hiddenWidth(page), 'Wynik').toBe(0);
    });
  }
});
