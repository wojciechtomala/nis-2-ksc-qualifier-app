import { COMPANIES } from '@shared/data/companies.data';
import { expect, test } from '@shared/fixtures/app.fixture';

for (const [group, companies] of Object.entries(COMPANIES)) {
  test.describe(group, () => {
    for (const company of companies) {
      const { description, name, result } = company;

      test(`${name} (${description}): ${result.status}`, async ({ assessmentFlow, resultPage }) => {
        const { justification } = resultPage;

        await assessmentFlow.openResult(company);
        await justification.showLegalBasis();

        await expect(resultPage.status).toHaveText(result.status);
        await expect.soft(resultPage.header).toContainText(name);
        await expect.soft(justification.root).toContainText(result.explanation);
        await expect.soft(justification.titles).toHaveText(Object.keys(result.statuses));
        await expect.soft(justification.statuses).toHaveText(Object.values(result.statuses));
        await expect.soft(justification.legalBasis).toHaveText(result.legalBasis);
        await expect.soft(resultPage.categories).toHaveText(result.size);
        await expect.soft(resultPage.deadlineNames).toHaveText(Object.keys(result.deadlines));
        await expect.soft(resultPage.deadlineDates).toHaveText(Object.values(result.deadlines));
        await expect.soft(resultPage.annotations.titles).toHaveText(result.annotations);
      });
    }
  });
}
