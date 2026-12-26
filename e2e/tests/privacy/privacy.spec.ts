import { BANK } from '@shared/data/companies/enterprises.data';
import { DEFENCE_UNIT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const DESCRIPTION = 'Tajny opis działalności';

test.describe('Prywatność odpowiedzi', () => {
  test('nazwa i opis działalności nie są wysyłane na serwer', async ({
    assessmentApi,
    assessmentFlow,
    summaryPage,
    surveyPage,
  }) => {
    await assessmentFlow.openSummary(BANK);
    await summaryPage.item('Start').changeButton.click();
    await surveyPage.answer({ S2: DESCRIPTION });
    await surveyPage.summaryButton.click();

    const request = assessmentApi.nextRequest();
    await summaryPage.checkResult();

    const { answers } = await request;
    expect(Object.keys(answers)).toEqual(expect.arrayContaining(['A1', 'F1', 'H4']));
    expect(JSON.stringify(answers)).not.toContain(BANK.name);
    expect(JSON.stringify(answers)).not.toContain(DESCRIPTION);
  });

  test('cała ocena korzysta tylko z serwera aplikacji', async ({
    assessmentFlow,
    baseURL,
    page,
  }) => {
    const origins = new Set<string>();
    page.on('request', (request) => origins.add(new URL(request.url()).origin));

    await assessmentFlow.openResult(BANK);

    expect([...origins]).toEqual([baseURL]);
  });

  test('przeglądarka niczego nie zapisuje', async ({ assessmentFlow, context, page }) => {
    await assessmentFlow.openResult(BANK);

    expect(await context.storageState({ indexedDB: true })).toEqual({ cookies: [], origins: [] });
    expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  });

  test('odświeżenie strony usuwa odpowiedzi i wynik', async ({
    assessmentFlow,
    page,
    surveyPage,
  }) => {
    await assessmentFlow.openResult(DEFENCE_UNIT);

    await page.reload();

    await surveyPage.waitForPart('S');
    await expect(surveyPage.question('S1').input).toBeEmpty();
  });

  test('przeglądarka ostrzega przed utratą odpowiedzi', async ({ page, surveyPage }) => {
    await surveyPage.open();
    await surveyPage.answer({ S1: DEFENCE_UNIT.name });

    const warning = page.waitForEvent('dialog');
    await page.close({ runBeforeUnload: true });

    expect((await warning).type()).toBe('beforeunload');
  });
});
