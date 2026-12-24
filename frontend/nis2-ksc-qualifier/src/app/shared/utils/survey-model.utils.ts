import {
  definitions,
  knownKeys,
  type Answer,
  type Answers,
  type Question,
} from 'nis2-ksc-rules-engine';
import type { SurveyModel } from '@shared/models/survey.model';
import { partIdOf } from '@shared/utils/survey-parts.utils';

const questions = [...definitions.questions, ...definitions.verificationQuestions];

function questionOf(key: string): Question | undefined {
  return questions.find(({ id }) => key === id || key.startsWith(`${id}.`));
}

function emptyAnswer({ type }: Question): Answer {
  if (type === 'multipleChoice') return [];
  return type === 'confirmation' ? false : '';
}

export function emptySurvey(): SurveyModel {
  const model: SurveyModel = {};
  for (const key of knownKeys) {
    const question = questionOf(key);
    if (question === undefined) continue;
    const part = partIdOf({ block: question.block, id: question.id, key });
    model[part] = { ...model[part], [key]: emptyAnswer(question) };
  }
  return model;
}

export function toAnswers(model: SurveyModel): Answers {
  return Object.assign({}, ...Object.values(model));
}
