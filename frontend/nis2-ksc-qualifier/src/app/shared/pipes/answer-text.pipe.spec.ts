import { surveyState, type Answer } from 'nis2-ksc-rules-engine';
import { TODAY, example } from '../../../testing/examples.utils';
import { AnswerTextPipe } from './answer-text.pipe';

const { questions } = surveyState(example('WATERWORKS').answers, TODAY);

function text(key: string, answer: Answer | undefined, unit = ''): string[] {
  const question = questions.find((element) => element.key === key);
  if (question === undefined) throw new Error(`Brak pytania ${key}`);
  return new AnswerTextPipe().transform(answer, question, unit).map((t) => t.replace(/\s/g, ' '));
}

describe('odpowiedź zapisana słowami', () => {
  it.each<[string, string, Answer | undefined, string, string[]]>([
    ['wybór z listy', 'C1', 'YES', '', ['Tak']],
    ['liczbę z jednostką', 'H5', 60000000, 'EUR', ['60 000 000 EUR']],
    ['datę', 'H3', '2025-12-31', '', ['31 grudnia 2025 r.']],
    ['potwierdzenie', 'S3', true, '', ['Potwierdzono']],
    ['tekst', 'S1', 'Wodociągi Demo', '', ['Wodociągi Demo']],
    ['brak odpowiedzi', 'S1', undefined, '', ['Nie podano']],
  ])('pokazuje %s', (_, key, answer, unit, expected) => {
    expect(text(key, answer, unit)).toEqual(expected);
  });

  it('każdy zaznaczony element pokazuje osobno', () => {
    expect(text('F1', ['WO', 'SC'])).toHaveLength(2);
  });
});
