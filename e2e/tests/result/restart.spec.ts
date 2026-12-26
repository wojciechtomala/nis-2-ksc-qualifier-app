import { DEFENCE_UNIT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Wypełnienie formularza od nowa', () => {
  test.beforeEach(async ({ assessmentFlow, resultPage }) => {
    await assessmentFlow.openResult(DEFENCE_UNIT);
    await resultPage.restartButton.click();
  });

  test('wymaga potwierdzenia, a rezygnacja zostawia wynik', async ({
    confirmationModal,
    resultPage,
  }) => {
    await expect(confirmationModal.root).toContainText(
      'Odpowiedzi i wynik zostaną usunięte z tej przeglądarki. Nie da się ich odzyskać.',
    );
    await expect(confirmationModal.cancelButton).toBeFocused();

    await confirmationModal.cancelButton.click();

    await expect(confirmationModal.root).toBeHidden();
    await expect(resultPage.restartButton).toBeFocused();
    await expect(resultPage.status).toHaveText(DEFENCE_UNIT.result.status);
  });

  test('po potwierdzeniu usuwa odpowiedzi i wynik', async ({
    confirmationModal,
    steps,
    surveyPage,
  }) => {
    await confirmationModal.confirmButton.click();

    await surveyPage.waitForPart('S');
    await expect(surveyPage.question('S1').input).toBeEmpty();
    await expect(steps.progress).toHaveAttribute('aria-valuenow', '0');
    await expect(steps.step('Wynik')).toBeDisabled();
  });
});
