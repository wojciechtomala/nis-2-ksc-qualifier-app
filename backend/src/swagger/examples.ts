import { answersToSend, assess, examples, RULES_VERSION, type Example } from 'nis2-ksc-rules-engine';

const companyExamples = <T>(value: (example: Example) => T) =>
  Object.fromEntries(
    examples.map((example) => [
      example.id,
      { summary: example.name, description: example.description, value: value(example) },
    ]),
  );

export const assessmentRequestExamples = companyExamples(({ assessmentDate, answers }) => ({
  rulesVersion: RULES_VERSION,
  assessmentDate,
  answers: answersToSend(answers),
}));

export const assessmentResponseExamples = companyExamples(({ assessmentDate, answers }) => {
  const { result, report, warnings } = assess(answersToSend(answers), assessmentDate);
  return { result, report, warnings };
});

export const euroRateExample = {
  date: '2025-12-31',
  rate: 4.2267,
  tableDate: '2025-12-31',
  tableNumber: '251/A/NBP/2025',
};
