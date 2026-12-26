import { SECTORS } from '@shared/constants/sectors.constants';
import { MACHINE_FACTORY } from '@shared/data/companies/enterprises.data';
import { expect, test } from '@shared/fixtures/app.fixture';

test.describe('Odpowiedzi, które wykluczają pozostałe', () => {
  test.beforeEach(({ assessmentFlow }) => assessmentFlow.openPart('F', MACHINE_FACTORY));

  test('„Żadne z powyższych” odznacza wybrane sektory', async ({ surveyPage }) => {
    const sectors = surveyPage.question('F1');
    await sectors.answer([SECTORS.banking, SECTORS.water]);

    await sectors.option(SECTORS.none).check();

    await expect(sectors.option(SECTORS.none)).toBeChecked();
    await expect(sectors.option(SECTORS.banking)).not.toBeChecked();
    await expect(sectors.option(SECTORS.water)).not.toBeChecked();
  });

  test('wybór sektora odznacza „Żadne z powyższych”', async ({ surveyPage }) => {
    const sectors = surveyPage.question('F1');
    await sectors.answer([SECTORS.none]);

    await sectors.option(SECTORS.banking).check();

    await expect(sectors.option(SECTORS.banking)).toBeChecked();
    await expect(sectors.option(SECTORS.none)).not.toBeChecked();
  });
});
