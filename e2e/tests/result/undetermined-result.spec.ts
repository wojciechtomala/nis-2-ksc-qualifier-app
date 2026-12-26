import { STATUS } from '@shared/constants/statuses.constants';
import { UNCERTAIN_WATERWORKS } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Wynik zależny od odpowiedzi „nie wiem”', () => {
  test.beforeEach(({ assessmentFlow }) => assessmentFlow.openResult(UNCERTAIN_WATERWORKS));

  test('pokazuje wynik dla każdej możliwej odpowiedzi', async ({ resultPage }) => {
    await expect(resultPage.header).toContainText(
      'Wynik może brzmieć: podmiot kluczowy albo nie podlega ustawie.',
    );
    await expect(resultPage.undetermined.items).toContainText(['Czy podmiot jest przedsiębiorcą']);
    await expect(resultPage.variants).toHaveText([
      `Tak ${STATUS.notCovered}`,
      `Nie ${STATUS.essential}`,
    ]);
  });

  test('prowadzi do pytania, które trzeba ustalić', async ({
    resultPage,
    summaryPage,
    surveyPage,
  }) => {
    await resultPage.changeAnswerButton.click();
    await surveyPage.waitForPart('C');

    await surveyPage.answer({ C1: 'Nie' });
    await surveyPage.summaryButton.click();
    await summaryPage.checkResult();

    await expect(resultPage.status).toHaveText(STATUS.essential);
  });
});
