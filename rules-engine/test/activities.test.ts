import { describe, expect, it } from 'vitest';
import { figures, activityAnswers, assessment, type Figures } from './helpers.js';
import { definitions, type Status } from '../src/index.js';

type Statuses = [micro: string, small: string, medium: string, large: string];

interface Expected {
  entrepreneur: Statuses;
  nonEntrepreneur: Statuses;
}

const SYMBOL: Partial<Record<Status, string>> = { ESSENTIAL: 'E', IMPORTANT: 'I', NOT_COVERED: '-' };
const SIZES: { figures: Figures; H11: string }[] = [
  { figures: [5, 0.5, 0.5], H11: 'BELOW_50' },
  { figures: [20, 5, 5], H11: 'BELOW_50' },
  { figures: [100, 20, 20], H11: 'FROM_50_TO_249' },
  { figures: [900, 900, 900], H11: 'AT_LEAST_250' },
];

const GENERAL: Record<1 | 2, Expected> = {
  1: { entrepreneur: ['-', '-', 'I', 'E'], nonEntrepreneur: ['E', 'E', 'E', 'E'] },
  2: { entrepreneur: ['-', '-', 'I', 'I'], nonEntrepreneur: ['I', 'I', 'I', 'I'] },
};

const ENTREPRENEUR_ONLY = [
  'Z1.EN.14',
  'Z1.TR.3',
  'Z1.ZD.14',
  'Z1.ZD.15',
  'Z1.ZD.20',
  'Z2.PR.3',
  'Z2.PR.4',
  'Z2.PR.5',
  'Z2.PR.6',
  'Z2.PR.7',
];
const HEALTHCARE = ['Z1.ZD.1', 'Z1.ZD.7', 'Z1.ZD.8'];

const EXCEPTIONS: Record<string, Partial<Expected>> = {
  ...Object.fromEntries(ENTREPRENEUR_ONLY.map((id) => [id, { nonEntrepreneur: ['-', '-', '-', '-'] }])),
  ...Object.fromEntries(HEALTHCARE.map((id) => [id, { nonEntrepreneur: ['-', '-', 'I', 'E'] }])),
  'Z1.EN.37': { entrepreneur: ['E', 'E', 'E', 'E'] },
  'Z1.IC.2': { entrepreneur: ['E', 'E', 'E', 'E'] },
  'Z1.IC.3': { entrepreneur: ['E', 'E', 'E', 'E'] },
  'Z1.IC.8': { entrepreneur: ['E', 'E', 'E', 'E'] },
  'Z1.IC.7': { entrepreneur: ['I', 'I', 'I', 'E'] },
  'Z1.IC.9': { entrepreneur: ['I', 'I', 'E', 'E'], nonEntrepreneur: ['I', 'I', 'E', 'E'] },
  'Z1.ICT.2': { entrepreneur: ['-', 'E', 'E', 'E'] },
  'Z2.JA.1': { entrepreneur: ['I', 'I', 'I', 'I'] },
};

function statuses(activity: string, C1: 'YES' | 'NO'): string[] {
  return SIZES.map((size) => {
    const asksForHeadcount = C1 === 'NO' && HEALTHCARE.includes(activity);
    const asksForSize = C1 === 'YES' || activity === 'Z1.IC.9';
    const { result } = assessment({
      C1,
      ...activityAnswers(activity),
      ...(asksForSize && figures(size.figures)),
      ...(asksForHeadcount && { H11: size.H11 }),
    });
    return (
      SYMBOL[
        result.activities.find((activityAssessment) => activityAssessment.activity === activity)?.status as Status
      ] ?? '?'
    );
  });
}

const idRange = (prefix: string, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => `${prefix}.${from + index}`);

const VERIFICATION_QUESTIONS: Record<string, string[]> = {
  'F3.CONCESSION': [...idRange('Z1.EN', 1, 9), ...idRange('Z1.EN', 15, 19), 'Z1.EN.21', 'Z1.EN.30', 'Z1.EN.31'],
  'F3.CONCESSION_REQUIRED': idRange('Z1.EN', 24, 26),
  'F3.NUCLEAR_OPERATOR': ['Z1.EN.37'],
  'F3.RAIL_INFRASTRUCTURE': ['Z1.TR.5'],
  'F3.RAIL_CARRIER': ['Z1.TR.6'],
  'F3.PORT': ['Z1.TR.11'],
  'F3.ROAD': ['Z1.TR.13'],
  'F3.WATER': ['Z1.WO.1'],
  'F3.SEWAGE': ['Z1.SC.1'],
  'F3.DNS': ['Z1.IC.2'],
  'F3.TLD': ['Z1.IC.3'],
  'F3.CLOUD': ['Z1.IC.4'],
  'F3.DC': ['Z1.IC.5'],
  'F3.CDN': ['Z1.IC.6'],
  'F3.TSP_CLOSED': ['Z1.IC.7'],
  'F3.TSP_QUALIFIED': ['Z1.IC.7'],
  'F3.ELECTRONIC_COMMS': ['Z1.IC.9'],
  'F3.TELECOM': ['Z1.IC.9'],
  'F3.MSP': ['Z1.ICT.1'],
  'F3.MSSP': ['Z1.ICT.2'],
  'F3.SPACE': ['Z1.KO.1'],
  'F3.POSTAL': ['Z2.PO.1'],
  'F3.NUCLEAR_INVESTOR': ['Z2.JA.1'],
  'F3.WASTE_BDO': idRange('Z2.OD', 1, 4),
  'F3.WASTE_MAIN_ACTIVITY': idRange('Z2.OD', 1, 4),
  'F3.FOOD': ['Z2.ZY.1'],
  'F3.CRITICAL_DEVICE': ['Z2.PR.1', 'Z2.PR.2'],
  'F3.RESEARCH': ['Z2.BA.1'],
};

const selectable = definitions.activities.filter(({ sector }) =>
  definitions.sectors.some(({ id, inSurvey }) => id === sector && inSurvey),
);

describe('status każdego rodzaju działalności w czterech kategoriach wielkości', () => {
  it.each(selectable.map(({ id, annex, label }) => ({ id, annex, label })))('$id: $label', ({ id, annex }) => {
    const expected = { ...GENERAL[annex], ...EXCEPTIONS[id] };
    expect(statuses(id, 'YES')).toEqual(expected.entrepreneur);
    expect(statuses(id, 'NO')).toEqual(expected.nonEntrepreneur);
  });

  it('pytania kontrolne są przypisane do właściwych rodzajów', () => {
    const assigned = Object.fromEntries(
      definitions.verificationQuestions.map(({ id }) => [
        id,
        definitions.activities
          .filter(({ verificationQuestions }) => verificationQuestions.includes(id))
          .map((activity) => activity.id),
      ]),
    );
    expect(assigned).toEqual(VERIFICATION_QUESTIONS);
  });

  it('kwalifikowany dostawca usług zaufania jest kluczowy bez względu na wielkość', () => {
    for (const size of SIZES) {
      expect(
        assessment({ ...activityAnswers('Z1.IC.7'), 'F3.TSP_QUALIFIED': 'YES', ...figures(size.figures) }).result
          .status,
      ).toBe('ESSENTIAL');
    }
  });
});
