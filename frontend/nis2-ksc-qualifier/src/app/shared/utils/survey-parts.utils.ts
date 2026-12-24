import { definitions, type Block, type VisibleQuestion } from 'nis2-ksc-rules-engine';
import type { SurveyPart } from '@shared/models/survey-part.model';

const SECTORS_PART = 'F';
const VERIFICATION_PART = 'F3';

export function partIdOf({ block, id, key }: { block: string; id: string; key: string }): string {
  if (id === 'F2') return key.replace('.', '-');
  return id.startsWith('F3.') ? VERIFICATION_PART : block;
}

function partTitle(id: string): string | null {
  if (id === SECTORS_PART) return 'Sektory';
  if (id === VERIFICATION_PART) return 'Pytania kontrolne';
  return definitions.sectors.find((sector) => id === `F2-${sector.id}`)?.name ?? null;
}

function blockOf({ block }: VisibleQuestion): Block | undefined {
  return definitions.blocks.find(({ id }) => id === block);
}

export function splitIntoParts(questions: readonly VisibleQuestion[]): SurveyPart[] {
  const parts = new Map<string, SurveyPart>();
  for (const question of questions) {
    const id = partIdOf(question);
    const block = blockOf(question);
    const part = parts.get(id);
    if (part) part.questions.push(question);
    else if (block) parts.set(id, { id, block, title: partTitle(id), questions: [question] });
  }
  return [...parts.values()];
}

export function changesAnswer(part: SurveyPart, key: string): boolean {
  return definitions.questions.some(
    ({ id, options = [] }) =>
      part.questions.some((question) => question.id === id) &&
      options.some(({ effect }) => effect?.setAnswer?.question === key),
  );
}
