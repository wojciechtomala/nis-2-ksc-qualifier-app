import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Dokumentacja API w Swaggerze', () => {
  test('przykładową firmę można ocenić bez wypełniania ankiety', async ({ swaggerPage, today }) => {
    await swaggerPage.open(today);

    await swaggerPage.assessmentButton.click();
    await swaggerPage.companies.selectOption('Piekarnia Demo');
    await swaggerPage.executeButton.click();

    await expect(swaggerPage.responseStatus).toHaveText('200');
    await expect(swaggerPage.responseBody).toContainText('"status": "NOT_COVERED"');
  });
});
