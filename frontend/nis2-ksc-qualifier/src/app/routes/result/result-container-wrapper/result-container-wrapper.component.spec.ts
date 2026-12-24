import { MatTabGroupHarness } from '@angular/material/tabs/testing';
import { example } from '../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../testing/survey-form.harness';

const PAGE = 'app-result-container';

describe('wynik', () => {
  it('podaje status, regułę, odpowiednik w dyrektywie i cytat przepisu', async () => {
    const form = await SurveyFormHarness.openResult(example('WATERWORKS').answers);
    const text = form.text(PAGE);
    expect(form.heading).toBe('Podmiot kluczowy');
    expect(text).toContain('Duży podmiot z załącznika nr 1 (KSC-K-1)');
    expect(text).toContain('Dyrektywa NIS 2: art. 3 ust. 1 lit. a (R-K-1).');

    const [basis] = form.element.querySelectorAll<HTMLElement>('app-rules-list-item button');
    basis?.click();
    await form.stable();
    expect(form.text('app-legal-basis-list')).toContain('załączniku nr 1');
  });

  it('podaje działalności do wniosku, organy, terminy i obowiązki', async () => {
    const form = await SurveyFormHarness.openResult(example('WATERWORKS').answers);
    const text = form.text(PAGE);
    expect(text).toContain('Każdą działalność wykaż osobno');
    expect(text).toContain('minister właściwy do spraw gospodarki wodnej');
    expect(text).toContain('3 kwietnia 2027 r.');

    const tabs = await form.harness(MatTabGroupHarness);
    await tabs.selectTab({ label: /Dla IT i compliance/ });
    const tab = await tabs.getSelectedTab();
    expect(await tab.getTextContent()).toContain('System zarządzania bezpieczeństwem informacji');
  });

  it('gdy ustawa nie obowiązuje, podaje powód jeden raz i nie pokazuje obowiązków', async () => {
    const form = await SurveyFormHarness.openResult(example('BAKERY').answers);
    const text = form.text(PAGE);

    expect(form.heading).toBe('Nie podlega ustawie');
    expect(text.match(/Działalność nie spełnia warunku/g)).toHaveLength(1);
    expect(text).not.toContain('Obowiązki');
    expect(text).not.toContain('Terminy');
  });

  it('przy odpowiedzi „nie wiem” pokazuje wynik każdego wariantu i prowadzi do pytania', async () => {
    const form = await SurveyFormHarness.openResult(example('UNCERTAIN_WATERWORKS').answers);
    const rows = [...form.element.querySelectorAll('tbody tr')].map((row) =>
      row.textContent.trim().replace(/\s+/g, ' '),
    );
    expect(rows).toEqual(['Tak Nie podlega ustawie', 'Nie Podmiot kluczowy']);

    await form.click('Zmień odpowiedź');
    expect(form.location.path()).toBe('/survey/C');
  });

  it('podaje źródła i zastrzeżenie', async () => {
    const form = await SurveyFormHarness.openResult(example('BANK').answers);
    const links = [...form.element.querySelectorAll<HTMLAnchorElement>('app-sources-container a')];

    expect(links.length).toBeGreaterThan(3);
    expect(links.every(({ rel, target }) => rel.includes('noopener') && target === '_blank')).toBe(
      true,
    );
    expect(form.text(PAGE)).toContain('Nie jest poradą prawną');
  });

  it('po zmianie odpowiedzi wynik przestaje być dostępny', async () => {
    const form = await SurveyFormHarness.openResult(example('BAKERY').answers);
    await form.visit('/survey/S');
    await form.type('S1', 'Piekarnia Przykładowa');
    await form.visit('/result');

    expect(form.location.path()).toBe('/summary');
  });

  it('usuwa odpowiedzi dopiero po potwierdzeniu w oknie', async () => {
    const form = await SurveyFormHarness.openResult(example('BAKERY').answers);
    await form.click('Wypełnij od nowa');
    await form.click('Anuluj', 'app-confirmation-modal');
    expect(form.heading).toBe('Nie podlega ustawie');

    await form.click('Wypełnij od nowa');
    await form.click('Wypełnij od nowa', 'app-confirmation-modal');
    expect(form.location.path()).toBe('/survey/S');
    expect(form.value('S3')).toBe(false);
    expect(form.store.report()).toBeNull();
  });
});
