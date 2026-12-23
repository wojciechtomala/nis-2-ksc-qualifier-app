import {
  definitions,
  assess,
  surveyState,
  type Answer,
  type Answers,
  type Report,
  type SurveyState,
  type Result,
} from '../src/index.js';

export const ASSESSMENT_DATE = '2026-12-21';

export type Figures = [headcount: number, turnoverMillions: number, balanceSheetMillions: number];

const DEFAULTS: Answers = {
  S3: true,
  A1: 'NONE_OF_THESE',
  B1: 'NONE',
  B3: 'NO',
  B4: 'NO',
  C1: 'YES',
  C2: 'NO',
  D6: 'YES',
  E1: 'PL',
  'F3.CONCESSION': 'YES',
  'F3.CONCESSION_REQUIRED': 'YES',
  'F3.RAIL_INFRASTRUCTURE': 'NO',
  'F3.RAIL_CARRIER': 'YES',
  'F3.PORT': 'YES',
  'F3.ROAD': 'YES',
  'F3.WATER': 'YES',
  'F3.SEWAGE': 'YES',
  'F3.DNS': ['PUBLIC_AUTHORITATIVE'],
  'F3.TLD': 'YES',
  'F3.CLOUD': ['SAAS'],
  'F3.DC': 'YES',
  'F3.CDN': 'NO',
  'F3.TSP_CLOSED': 'NO',
  'F3.TSP_QUALIFIED': 'NO',
  'F3.ELECTRONIC_COMMS': 'YES',
  'F3.TELECOM': 'YES',
  'F3.MSP': 'YES',
  'F3.MSSP': 'EXTERNAL_CLIENTS',
  'F3.SPACE': 'NO',
  'F3.NUCLEAR_OPERATOR': 'YES',
  'F3.NUCLEAR_INVESTOR': 'YES',
  'F3.CRITICAL_DEVICE': 'NO',
  'F3.FOOD': 'YES',
  'F3.WASTE_BDO': 'YES',
  'F3.WASTE_MAIN_ACTIVITY': 'YES',
  'F3.POSTAL': 'YES',
  'F3.RESEARCH': 'YES',
  G1: 'PL',
  H1: 'NO',
  H2: 'EUR',
  H3: '2025-12-31',
  H9: 'NO',
  H10: 'YES',
  H12: 'SAME',
  I1: 'NO',
  I2: 'BEFORE_AMENDMENT',
  I4: 'NO',
  I5: 'NO',
  I6: 'NO',
  J1: ['NONE'],
};

const inMillions = (amount: number) => Math.round(amount * 1_000_000);

export function figures([headcount, turnover, balanceSheet]: Figures): Answers {
  return { H4: headcount, H5: inMillions(turnover), H6: inMillions(balanceSheet) };
}

export function groupFigures(total: Figures, [headcount, turnover, balanceSheet]: Figures): Answers {
  return { H1: 'YES', ...figures(total), H8a: headcount, H8b: inMillions(turnover), H8c: inMillions(balanceSheet) };
}

export function activityAnswers(...activities: string[]): Answers {
  const answers: Record<string, string[]> = { F1: [] };
  const append = (key: string, code: string) => {
    answers[key] = [...new Set([...(answers[key] ?? []), code])];
  };
  for (const id of activities) {
    const activity = definitions.activities.find((element) => element.id === id);
    const sector = definitions.sectors.find((element) => element.id === activity?.sector);
    if (activity === undefined || sector === undefined || !sector.inSurvey)
      throw new Error(`Nie można wybrać rodzaju ${id}`);
    append('F1', sector.id);
    if (sector.directActivity === undefined) append(`F2.${sector.id}`, id);
  }
  return answers;
}

function defaultAnswer(id: string, answers: Answers): Answer | undefined {
  return id === 'I1' && 'F2.FIN' in answers ? 'YES' : DEFAULTS[id];
}

export function completeSurvey(given: Answers, date = ASSESSMENT_DATE): SurveyState {
  const answers = { ...given };
  for (;;) {
    const state = surveyState(answers, date);
    const missing = state.questions.filter(({ key }) => !(key in answers) && !(key in state.answers));
    const added = missing.flatMap(({ key, id }) => {
      const value = defaultAnswer(id, answers);
      return value === undefined ? [] : [[key, value] as const];
    });
    if (added.length === 0) return state;
    Object.assign(answers, Object.fromEntries(added));
  }
}

export function assessment(
  given: Answers,
  date = ASSESSMENT_DATE,
): { state: SurveyState; result: Result; report: Report } {
  const state = completeSurvey(given, date);
  const { errors, result, report } = assess(state.answers, date);
  if (result === null || report === null) throw new Error(`Odpowiedzi z błędami: ${JSON.stringify(errors)}`);
  const redundant = Object.keys(given).filter((key) => !state.questions.some((question) => question.key === key));
  if (redundant.length > 0) throw new Error(`Odpowiedzi na ukryte pytania: ${redundant.join(', ')}`);
  return { state, result, report };
}

export function visibleKeys(state: SurveyState): string[] {
  return state.questions.map(({ key }) => key);
}

export function codes(issues: { question: string | null; code: string }[]): string[] {
  return issues.map(({ question, code }) => `${question ?? '-'}:${code}`);
}
