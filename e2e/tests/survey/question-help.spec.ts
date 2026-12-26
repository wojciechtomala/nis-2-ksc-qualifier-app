import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test('„Dlaczego pytamy?” pokazuje i chowa wyjaśnienie z podstawą prawną', async ({
  assessmentFlow,
  surveyPage,
}) => {
  const { helpButton, legalBasis } = surveyPage.question('B1');
  await assessmentFlow.openPart('B', MACHINE_FACTORY);
  await expect(helpButton).toHaveAttribute('aria-expanded', 'false');

  await helpButton.click();
  await expect(helpButton).toHaveAttribute('aria-expanded', 'true');
  await expect(legalBasis).toContainText('art. 7l');

  await helpButton.click();
  await expect(legalBasis).toBeHidden();
});
