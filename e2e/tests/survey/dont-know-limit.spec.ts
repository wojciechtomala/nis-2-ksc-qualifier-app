import { UNCERTAIN_WATERWORKS } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';
import { company } from '@shared/utils/company.utils';

const TOO_UNCERTAIN_WATERWORKS = company({
  ...UNCERTAIN_WATERWORKS,
  parts: {
    ...UNCERTAIN_WATERWORKS.parts,
    B: { B1: 'Nie wiem', B3: 'Nie wiem', B4: 'Nie wiem' },
    F3: { 'F3.WATER': 'Nie wiem' },
  },
});

test.describe('Limit odpowiedzi „nie wiem”', () => {
  test('licznik pojawia się przy pierwszej takiej odpowiedzi', async ({
    assessmentFlow,
    steps,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('C', UNCERTAIN_WATERWORKS);
    await expect(steps.dontKnowCount).toBeHidden();

    await surveyPage.answer({ C1: 'Nie wiem' });

    await expect(steps.dontKnowCount).toHaveText(
      'Odpowiedzi „nie wiem” w pytaniach o status: 1 z 4',
    );
  });

  test('przekroczenie limitu blokuje wynik do czasu ustalenia odpowiedzi', async ({
    assessmentFlow,
    steps,
    summaryPage,
    surveyPage,
  }) => {
    await assessmentFlow.openSummary(TOO_UNCERTAIN_WATERWORKS);
    await expect(steps.dontKnowCount).toContainText('5 z 4');
    await expect(summaryPage.error).toContainText('Za dużo odpowiedzi „nie wiem”.');
    await expect(summaryPage.checkButton).toBeDisabled();

    await summaryPage.item('Decyzje organów i statusy szczególne').changeButton.click();
    await surveyPage.answer({ B3: 'Nie' });
    await surveyPage.summaryButton.click();

    await expect(summaryPage.error).toBeHidden();
    await expect(summaryPage.checkButton).toBeEnabled();
  });
});
