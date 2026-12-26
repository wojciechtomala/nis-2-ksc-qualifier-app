import { SECTORS } from '@shared/constants/sectors.constants';
import { STATUS } from '@shared/constants/statuses.constants';
import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test('zmiana odpowiedzi unieważnia wynik do czasu ponownego sprawdzenia', async ({
  assessmentFlow,
  resultPage,
  steps,
  summaryPage,
  surveyPage,
}) => {
  await assessmentFlow.openResult(MACHINE_FACTORY);
  await expect(resultPage.status).toHaveText(STATUS.important);

  await resultPage.changeButton.click();
  await summaryPage.waitForOpen();
  await expect(steps.step('Wynik')).toBeEnabled();

  await summaryPage.item('Działalność: Sektory').changeButton.click();
  await surveyPage.question('F1').option(SECTORS.none).check();
  await expect(steps.step('Wynik')).toBeDisabled();

  await surveyPage.summaryButton.click();
  await summaryPage.checkResult();
  await expect(resultPage.status).toHaveText(STATUS.notCovered);
});
