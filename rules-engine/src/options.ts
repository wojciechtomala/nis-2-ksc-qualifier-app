import { dateConstant, definitions, activityById, sectorById } from './definitions.js';
import type { AnswerOption, Question, Activity, Sector } from './types.js';

export function describeActivity(activity: Activity, assessmentDate: string): { label: string; quote: string } {
  const { change } = activity;
  return change && assessmentDate >= dateConstant(change.from)
    ? { label: change.label, quote: change.quote }
    : { label: activity.label, quote: activity.quote };
}

export const surveySectors: readonly Sector[] = definitions.sectors.filter((sector) => sector.inSurvey);

export function sectorActivities(sector: string): Activity[] {
  return definitions.activities.filter((activity) => activity.sector === sector);
}

function sectorOptions(): AnswerOption[] {
  return surveySectors.map((sector) => ({
    code: sector.id,
    label: sector.label,
    group: `Załącznik nr ${sector.annex}`,
    ...(sector.hint && { description: sector.hint }),
    ...(sector.directActivity && {
      quote: activityById(sector.directActivity).quote,
      effect: { activities: [sector.directActivity] },
    }),
  }));
}

function activityOptions(sector: string, assessmentDate: string): AnswerOption[] {
  return sectorActivities(sector).map((activity) => ({
    code: activity.id,
    ...describeActivity(activity, assessmentDate),
    ...(activity.hint && { description: activity.hint }),
    ...(activity.subsector && { group: activity.subsector }),
    effect: { activities: [activity.id] },
  }));
}

export function questionOptions(question: Question, sector: string | null, assessmentDate: string): AnswerOption[] {
  const fixed = question.options ?? [];
  if (question.optionsSource === 'SECTORS') return [...sectorOptions(), ...fixed];
  if (question.optionsSource === 'SECTOR_ACTIVITIES' && sector !== null)
    return [...activityOptions(sector, assessmentDate), ...fixed];
  return fixed;
}

export const knownKeys: ReadonlySet<string> = new Set([
  ...definitions.questions.flatMap((question) =>
    question.perSectorOf
      ? surveySectors.filter((sector) => !sector.directActivity).map((sector) => `${question.id}.${sector.id}`)
      : [question.id],
  ),
  ...definitions.verificationQuestions.flatMap((question) =>
    question.perActivity
      ? definitions.activities
          .filter((activity) => activity.verificationQuestions.includes(question.id))
          .map((activity) => `${question.id}.${activity.id}`)
      : [question.id],
  ),
]);

export function sectorName(id: string): string {
  return sectorById(id).name;
}
