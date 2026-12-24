import { example, withoutPart } from '../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../testing/survey-form.harness';

const { answers: cybersecurity } = example('CYBERSECURITY');

const CORRECTION = 'poprawiono odpowiedź w pytaniu C1';

describe('część formularza', () => {
  it('nie przechodzi dalej bez odpowiedzi i prowadzi do pierwszej z nich', async () => {
    const form = await SurveyFormHarness.open();
    await form.click(/^Dalej/);

    expect(form.heading).toBe('Start');
    expect(form.error('S3')).not.toBe('');
    expect(form.text('.sheet-error')).toBe('Pytania do uzupełnienia lub poprawienia: 1');
    expect(document.activeElement?.closest('app-confirmation-field')).not.toBeNull();

    await form.answer('S3', true);
    expect(form.error('S3')).toBe('');
    expect(form.text('.sheet-error')).toBe('');
  });

  it('rozwija pomoc z podstawą prawną', async () => {
    const form = await SurveyFormHarness.open({ answers: { S3: true }, url: '/survey/A' });
    expect(form.text('app-legal-basis-list')).toBe('');

    await form.click(/Dlaczego pytamy/);
    expect(form.text('app-legal-basis-list')).toContain('art. 1 ust. 2 pkt 3');
  });

  it('po podaniu danych pokazuje obliczoną kategorię wielkości', async () => {
    const answers = withoutPart(cybersecurity, 'H');
    const form = await SurveyFormHarness.open({ answers, url: '/survey/H' });
    await form.answerPart(cybersecurity);

    expect(form.text('app-questions-list-item app-notice-container')).toContain(
      'mały przedsiębiorca',
    );
  });

  it('odpowiedź poprawioną przez reguły pokazuje i blokuje, podając powód', async () => {
    const answers = { ...withoutPart(cybersecurity, 'D'), C1: 'YES', C2: 'STATE' };
    const form = await SurveyFormHarness.open({ answers, url: '/survey/D' });
    await form.answer('D1', 'PUBLIC_AUTHORITY');
    expect(form.text('app-sheet-header-container')).toContain(CORRECTION);

    await form.visit('/survey/C');
    const [yes, no] = await form.radios('C1');
    expect(await yes?.isChecked()).toBe(false);
    expect(await no?.isChecked()).toBe(true);
    expect(await no?.isDisabled()).toBe(true);
    expect(form.text('[id="C1-messages"]')).toContain(CORRECTION);
  });
});
