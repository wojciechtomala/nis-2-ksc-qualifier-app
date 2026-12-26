import { CYBERSECURITY_FIRM } from '@shared/data/companies/enterprises.data';
import { WATERWORKS } from '@shared/data/companies/public-entities.data';
import {
  GROWING_FACTORY,
  POWER_PLANT,
  SOCIAL_NETWORK,
  UNCERTAIN_WATERWORKS,
} from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';
import { accessibilityProblems } from '@shared/utils/accessibility.utils';

const MATERIAL_MONTH_BUTTON = '.mat-calendar-period-button';

const SURVEYS = [WATERWORKS, POWER_PLANT, SOCIAL_NETWORK, GROWING_FACTORY];

test.describe('Zgodność z WCAG 2.2 na poziomie AA', () => {
  for (const company of SURVEYS) {
    test(`części ankiety (${company.description})`, async ({ assessmentFlow, page }) => {
      await assessmentFlow.openSummary(company, async (part) =>
        expect(await accessibilityProblems(page), `Część ${part}`).toEqual([]),
      );
    });
  }

  test('część z błędami i otwartym wyjaśnieniem', async ({ assessmentFlow, page, surveyPage }) => {
    await assessmentFlow.openPart('H', CYBERSECURITY_FIRM);
    await surveyPage.question('H1').helpButton.click();
    await surveyPage.next();
    await expect(surveyPage.invalidCount).toBeVisible();

    expect(await accessibilityProblems(page)).toEqual([]);
  });

  test('kalendarz bez przycisku zmiany miesiąca z biblioteki Angular Material', async ({
    assessmentFlow,
    datePicker,
    page,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('H', CYBERSECURITY_FIRM);
    await surveyPage.question('H3').calendarButton.click();
    await expect(datePicker.root).toBeVisible();

    expect(await accessibilityProblems(page, MATERIAL_MONTH_BUTTON)).toEqual([]);
  });

  test('podsumowanie, wynik i okno potwierdzenia', async ({
    assessmentFlow,
    confirmationModal,
    page,
    resultPage,
    summaryPage,
  }) => {
    await assessmentFlow.openSummary(WATERWORKS);
    expect(await accessibilityProblems(page), 'Podsumowanie').toEqual([]);

    await summaryPage.checkResult();
    await resultPage.justification.showLegalBasis();
    expect(await accessibilityProblems(page), 'Wynik').toEqual([]);

    await resultPage.restartButton.click();
    await expect(confirmationModal.root).toBeVisible();
    expect(await accessibilityProblems(page), 'Okno potwierdzenia').toEqual([]);
  });

  test('wynik zależny od odpowiedzi „nie wiem”', async ({ assessmentFlow, page }) => {
    await assessmentFlow.openResult(UNCERTAIN_WATERWORKS);

    expect(await accessibilityProblems(page)).toEqual([]);
  });
});
