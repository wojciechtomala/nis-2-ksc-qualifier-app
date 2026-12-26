import { STATUS } from '@shared/constants/statuses.constants';
import { SPECIAL_SERVICE } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Obsługa bez myszy', () => {
  test('po zmianie ekranu fokus trafia na jego nagłówek', async ({
    assessmentFlow,
    resultPage,
    summaryPage,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('A', SPECIAL_SERVICE);
    await expect(surveyPage.heading).toBeFocused();

    await surveyPage.answer(SPECIAL_SERVICE.parts['A'] ?? {});
    await surveyPage.next();
    await expect(summaryPage.heading).toBeFocused();

    await summaryPage.checkResult();
    await expect(resultPage.status).toBeFocused();
  });

  test('całą ocenę można wypełnić samą klawiaturą', async ({
    page: { keyboard },
    resultPage,
    summaryPage,
    surveyPage,
  }) => {
    const confirmation = surveyPage.question('S3').options;
    const exclusion = surveyPage.question('A1');
    await surveyPage.open();
    await surveyPage.question('S2').input.focus();

    await keyboard.press('Tab');
    await expect(confirmation).toBeFocused();
    await keyboard.press('Space');
    await expect(confirmation).toBeChecked();
    await keyboard.press('Tab');
    await expect(surveyPage.nextButton).toBeFocused();
    await keyboard.press('Enter');

    await expect(surveyPage.heading).toBeFocused();
    await keyboard.press('Tab');
    await expect(exclusion.helpButton).toBeFocused();
    await keyboard.press('Tab');
    await keyboard.press('Space');
    await expect(exclusion.options.first()).toBeChecked();
    await keyboard.press('Tab');
    await expect(surveyPage.backButton).toBeFocused();
    await keyboard.press('Tab');
    await keyboard.press('Enter');

    await expect(summaryPage.heading).toBeFocused();
    await summaryPage.checkButton.focus();
    await keyboard.press('Enter');
    await expect(resultPage.status).toHaveText(STATUS.notCovered);
  });
});
