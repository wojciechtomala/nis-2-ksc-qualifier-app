import { Router } from 'express';
import { z } from 'zod';
import { answersToSend, assess, isValidDate, RULES_VERSION, type ValidationIssue } from 'nis2-ksc-rules-engine';
import { HttpError } from '../middleware/errors.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const assessmentRequest = z.strictObject({
  rulesVersion: z.string(),
  assessmentDate: z
    .string()
    .refine(isValidDate, { message: 'Podaj datę w formacie RRRR-MM-DD', abort: true })
    .refine((date) => date <= new Date(Date.now() + DAY_MS).toISOString().slice(0, 10), {
      message: 'Data oceny nie może być z przyszłości',
    }),
  answers: z.record(z.string(), z.unknown()),
});

const issueDetails = ({ question, code, message }: ValidationIssue) => ({
  field: question ?? 'answers',
  code,
  message,
});

export const assessmentRouter = Router();

assessmentRouter.post('/', (req, res) => {
  const { rulesVersion, assessmentDate, answers } = assessmentRequest.parse(req.body);
  if (rulesVersion !== RULES_VERSION) {
    throw new HttpError(409, 'Ankieta korzysta z innej wersji reguł. Odśwież stronę i oceń ponownie.', {
      rulesVersion: RULES_VERSION,
    });
  }
  const { errors, warnings, result, report } = assess(answersToSend(answers), assessmentDate);
  if (result === null) throw new HttpError(400, 'Niepoprawne odpowiedzi w ankiecie', errors.map(issueDetails));
  res.json({ result, report, warnings });
});
