import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const OUT_OF_RANGE = 'Data spoza dozwolonego zakresu.';

const ACCEPTED_DATES = [
  { shown: '31.12.2025', typed: '31.12.2025' },
  { shown: '31.12.2025', typed: '31-12-2025' },
  { shown: '31.12.2025', typed: '31/12/2025' },
  { shown: '31.12.2025', typed: '2025-12-31' },
  { shown: '01.01.2026', typed: '1.1.2026' },
];

const INVALID_DATES = [
  { reason: 'słowo zamiast daty', typed: 'jutro' },
  { reason: 'dzień, którego nie ma w kalendarzu', typed: '31.02.2026' },
  { reason: 'data z przyszłości', typed: '22.12.2026' },
];

test.describe('Daty w ankiecie', () => {
  test.beforeEach(({ assessmentFlow }) => assessmentFlow.openPart('H', MACHINE_FACTORY));

  for (const { shown, typed } of ACCEPTED_DATES) {
    test(`data „${typed}” jest przyjmowana jako ${shown}`, async ({ surveyPage }) => {
      const { input, messages } = surveyPage.question('H3');

      await input.fill(typed);
      await input.blur();

      await expect(input).toHaveValue(shown);
      await expect(messages).toBeEmpty();
    });
  }

  for (const { reason, typed } of INVALID_DATES) {
    test(`${reason} („${typed}”) jest odrzucana z wyjaśnieniem`, async ({ surveyPage }) => {
      const { input, messages } = surveyPage.question('H3');

      await input.fill(typed);
      await input.blur();

      await expect(messages).toHaveText(OUT_OF_RANGE);
      await expect(input).toHaveValue(typed);
    });
  }

  test('datę można wybrać z kalendarza, ale tylko do dnia oceny', async ({
    datePicker,
    surveyPage,
  }) => {
    const { calendarButton, input, root } = surveyPage.question('H3');
    await expect(root).toContainText('dd.mm.rrrr, do 21 grudnia 2026 r.');

    await calendarButton.click();
    await expect(datePicker.day('22 grudnia 2026')).toBeDisabled();
    await datePicker.day('21 grudnia 2026').click();

    await expect(input).toHaveValue('21.12.2026');
  });

  test('stary dzień bilansowy wymaga sprawdzenia, ale nie zatrzymuje ankiety', async ({
    surveyPage,
  }) => {
    await surveyPage.answer({ ...MACHINE_FACTORY.parts['H'], H3: '31.12.2024' });
    await expect(surveyPage.question('H3').messages).toContainText(
      'Czy to na pewno ostatnie sprawozdanie finansowe?',
    );

    await surveyPage.next();

    await surveyPage.waitForPart('I');
  });
});
