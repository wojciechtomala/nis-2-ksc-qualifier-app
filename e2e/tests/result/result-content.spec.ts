import { BAKERY, BANK } from '@shared/data/companies/enterprises.data';
import { WATERWORKS } from '@shared/data/companies/public-entities.data';
import { POWER_PLANT } from '@shared/data/companies/special-cases.data';
import { expect, test } from '@shared/fixtures/app.fixture';

const OFFICIAL_SOURCES =
  /^https:\/\/(dziennikustaw\.gov\.pl|eur-lex\.europa\.eu|www\.cyber\.gov\.pl)\//;

const OBLIGATIONS = {
  management: [
    'Wpis do wykazu i aktualizacja danych',
    'Odpowiedzialność kierownika podmiotu',
    'Coroczne szkolenie kierownika',
    'Nadzór organu',
    'Kara pieniężna dla podmiotu',
    'Kara pieniężna dla kierownika',
  ],
  itCompliance: [
    'System zarządzania bezpieczeństwem informacji',
    'Zespół lub umowa z dostawcą usług bezpieczeństwa',
    'Dokumentacja bezpieczeństwa',
    'Niekaralność osób zajmujących się bezpieczeństwem',
    'Osoby do kontaktu',
    'Informacje dla użytkowników usługi',
    'System teleinformatyczny S46',
    'Zgłaszanie incydentów poważnych',
    'Audyt bezpieczeństwa',
    'Dostawcy wysokiego ryzyka',
  ],
};

test.describe('Treść wyniku', () => {
  test('nagłówek podaje datę oceny, stan prawny i wersję reguł', async ({
    assessmentFlow,
    resultPage,
  }) => {
    await assessmentFlow.openResult(BANK);

    await expect(resultPage.header).toContainText(
      /Data oceny: 21 grudnia 2026 r\., stan prawny na .+ r\., wersja reguł [\d.]+/,
    );
  });

  test('dane do wniosku obejmują każdą działalność i organy właściwe', async ({
    assessmentFlow,
    resultPage,
  }) => {
    await assessmentFlow.openResult(WATERWORKS);

    await expect(resultPage.registration.items).toHaveText([
      ...Object.keys(WATERWORKS.result.statuses),
      'minister właściwy do spraw gospodarki wodnej',
      'minister właściwy do spraw informatyzacji',
    ]);
  });

  test('obowiązki są podzielone na zadania zarządu i działu IT', async ({
    assessmentFlow,
    resultPage,
  }) => {
    const { obligations } = resultPage;
    await assessmentFlow.openResult(WATERWORKS);
    await expect(obligations.titles).toHaveText(OBLIGATIONS.management);

    await resultPage.obligationsTab('Dla IT i compliance').click();
    await expect(obligations.titles).toHaveText(OBLIGATIONS.itCompliance);
  });

  test('wielkość podmiotu z grupy uwzględnia wyjątek dla niezależnych systemów', async ({
    assessmentFlow,
    resultPage,
  }) => {
    await assessmentFlow.openResult(POWER_PLANT);

    await expect(resultPage.size.root).toContainText(
      'Kategoria samego podmiotu, bez danych grupy: średni przedsiębiorca',
    );
    await expect(resultPage.size.root).toContainText('Zastosowano wyjątek dla grup kapitałowych.');
  });

  test('podmiot poza ustawą nie dostaje terminów ani obowiązków', async ({
    assessmentFlow,
    resultPage,
  }) => {
    await assessmentFlow.openResult(BAKERY);

    await expect(resultPage.nextSteps.root).toBeVisible();
    await expect(resultPage.registration.root).toBeHidden();
    await expect(resultPage.deadlines.root).toBeHidden();
    await expect(resultPage.obligations.root).toBeHidden();
  });

  test('źródła prowadzą do oficjalnych stron w nowej karcie', async ({
    assessmentFlow,
    resultPage,
  }) => {
    await assessmentFlow.openResult(BANK);
    const links = await resultPage.sources.links.all();

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      await expect(link).toHaveAttribute('href', OFFICIAL_SOURCES);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
