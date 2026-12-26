import { COURT } from '@shared/data/companies/public-entities.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const CORRECTION =
  'Wskazana jednostka nie jest przedsiębiorcą, więc poprawiono odpowiedź w pytaniu C1 na „Nie”.';

test.describe('Odpowiedź o przedsiębiorcy sprzeczna z rodzajem jednostki', () => {
  test.beforeEach(async ({ assessmentFlow, surveyPage }) => {
    await assessmentFlow.openPart('F', COURT);
    await surveyPage.backButton.click();
    await surveyPage.waitForPart('D');
  });

  test('jest poprawiana i blokowana z wyjaśnieniem', async ({ surveyPage }) => {
    const entrepreneur = surveyPage.question('C1');
    await expect(surveyPage.notices).toHaveText([CORRECTION]);

    await surveyPage.backButton.click();
    await surveyPage.waitForPart('C');

    await expect(entrepreneur.messages).toHaveText(CORRECTION);
    await expect(entrepreneur.option('Nie')).toBeChecked();
    await expect(entrepreneur.option('Tak')).toBeDisabled();
  });

  test('wraca do poprzedniej postaci po zmianie rodzaju jednostki', async ({ surveyPage }) => {
    const entrepreneur = surveyPage.question('C1');
    await surveyPage.backButton.click();
    await surveyPage.waitForPart('C');

    await surveyPage.answer({ C2: 'Nie' });

    await expect(entrepreneur.messages).toBeEmpty();
    await expect(entrepreneur.option('Tak')).toBeChecked();
    await expect(entrepreneur.option('Tak')).toBeEnabled();
  });
});
