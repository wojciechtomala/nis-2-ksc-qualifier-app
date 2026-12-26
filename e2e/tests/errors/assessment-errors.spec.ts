import { DEFENCE_UNIT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const NO_CONNECTION = 'Nie udało się połączyć z serwerem. Spróbuj ponownie za chwilę.';
const RESPONSE_TIMEOUT = 10_000;

test.describe('Błędy podczas sprawdzania wyniku', () => {
  test.beforeEach(({ assessmentFlow }) => assessmentFlow.openSummary(DEFENCE_UNIT));

  test('po utracie połączenia można spróbować ponownie', async ({
    assessmentApi,
    resultPage,
    summaryPage,
  }) => {
    await assessmentApi.disconnect();
    await summaryPage.checkResult();
    await expect(summaryPage.error).toHaveText(NO_CONNECTION);

    await assessmentApi.reconnect();
    await summaryPage.checkResult();

    await expect(resultPage.status).toHaveText(DEFENCE_UNIT.result.status);
  });

  test('strona błędu zamiast odpowiedzi nie trafia do komunikatu', async ({
    assessmentApi,
    summaryPage,
  }) => {
    await assessmentApi.respondWithErrorPage(502);

    await summaryPage.checkResult();

    await expect(summaryPage.error).toHaveText(NO_CONNECTION);
  });

  test('zbyt długie oczekiwanie kończy się komunikatem', async ({ assessmentApi, summaryPage }) => {
    await assessmentApi.hold();

    await summaryPage.checkResult();

    await expect(summaryPage.error).toHaveText(NO_CONNECTION, { timeout: 2 * RESPONSE_TIMEOUT });
    await expect(summaryPage.checkButton).toBeEnabled();
  });

  test('podczas oczekiwania nie można wysłać odpowiedzi drugi raz', async ({
    assessmentApi,
    resultPage,
    summaryPage,
  }) => {
    const release = await assessmentApi.hold();

    await summaryPage.checkResult();
    await expect(summaryPage.checkButton).toBeDisabled();

    release();
    await resultPage.waitForOpen();
  });

  test('przekroczony limit żądań jest wyjaśniony', async ({ assessmentApi, summaryPage }) => {
    const error = 'Zbyt wiele żądań. Spróbuj ponownie później.';
    await assessmentApi.respond(429, { error });

    await summaryPage.checkResult();

    await expect(summaryPage.error).toHaveText(error);
  });

  test('nowsza wersja reguł na serwerze wymaga odświeżenia strony', async ({
    assessmentApi,
    summaryPage,
  }) => {
    await assessmentApi.changeRequest({ rulesVersion: '2026.01.01.1' });

    await summaryPage.checkResult();

    await expect(summaryPage.error).toHaveText(
      'Ankieta korzysta z innej wersji reguł. Odśwież stronę i oceń ponownie.',
    );
  });

  test('odpowiedzi odrzucone przez serwer mają podaną przyczynę', async ({
    assessmentApi,
    summaryPage,
  }) => {
    await assessmentApi.changeRequest({ answers: { A1: 'NONE_OF_THESE', B1: 'NONE' } });

    await summaryPage.checkResult();

    await expect(summaryPage.error).toContainText('Niepoprawne odpowiedzi w ankiecie: ');
    await expect(summaryPage.error).toContainText('To pole jest wymagane.');
  });
});
