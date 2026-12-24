import { example, withoutPart } from '../../../../../testing/examples.utils';
import { SurveyFormHarness } from '../../../../../testing/survey-form.harness';

const answers = withoutPart(example('CYBERSECURITY').answers, 'F');

describe('pole wielokrotnego wyboru', () => {
  it('odpowiedź „żadne z powyższych” wyklucza pozostałe', async () => {
    const form = await SurveyFormHarness.open({ answers, url: '/survey/F' });
    await form.answer('F1', ['WO', 'SC']);
    expect(form.value('F1')).toEqual(['WO', 'SC']);

    await form.answer('F1', ['NONE']);
    expect(form.value('F1')).toEqual(['NONE']);

    await form.answer('F1', ['WO']);
    expect(form.value('F1')).toEqual(['WO']);
  });
});
