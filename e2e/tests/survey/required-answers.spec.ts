import { BANK } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Wymagane odpowiedzi', () => {
  test('bez potwierdzenia zasad ankieta nie przechodzi dalej', async ({ surveyPage }) => {
    const confirmation = surveyPage.question('S3');
    await surveyPage.open();

    await surveyPage.next();

    await expect(confirmation.messages).toHaveText('Potwierdź, żeby przejść dalej.');
    await surveyPage.waitForPart('S');
  });

  test('brak odpowiedzi jest opisany przy każdym pytaniu, a fokus trafia na pierwsze', async ({
    assessmentFlow,
    surveyPage,
  }) => {
    await assessmentFlow.openPart('B', BANK);

    await surveyPage.next();

    for (const key of ['B1', 'B3', 'B4']) {
      await expect(surveyPage.question(key).messages).toHaveText('To pole jest wymagane.');
    }
    await expect(surveyPage.invalidCount).toHaveText('Pytania do uzupełnienia lub poprawienia: 3');
    await expect(surveyPage.question('B1').options.first()).toBeFocused();
  });

  test('komunikat znika po uzupełnieniu odpowiedzi', async ({ assessmentFlow, surveyPage }) => {
    const decision = surveyPage.question('B1');
    await assessmentFlow.openPart('B', BANK);
    await surveyPage.next();

    await decision.answer('Nie');

    await expect(decision.messages).toBeEmpty();
    await expect(surveyPage.invalidCount).toHaveText('Pytania do uzupełnienia lub poprawienia: 2');
  });

  test('puste pola opcjonalne nie zatrzymują ankiety', async ({ surveyPage }) => {
    await surveyPage.open();
    await expect(surveyPage.question('S1').input).toBeEmpty();
    await expect(surveyPage.question('S2').input).toBeEmpty();

    await surveyPage.question('S3').answer(true);
    await surveyPage.next();

    await surveyPage.waitForPart('A');
  });
});
