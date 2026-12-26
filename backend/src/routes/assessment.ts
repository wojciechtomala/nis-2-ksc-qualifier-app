import { Router, type Response } from 'express';
import { answersToSend, assess, RULES_VERSION, type ValidationIssue } from 'nis2-ksc-rules-engine';
import { HttpError } from '../middleware/errors.js';
import { AssessmentRequestModel, type AssessmentResponseModel } from '../models/assessment.model.js';
import type { ErrorDetailModel } from '../models/error.model.js';
import { validate } from '../validators/model.validator.js';

const errorDetail = ({ question, code, message }: ValidationIssue): ErrorDetailModel => ({
  field: question ?? 'answers',
  code,
  message,
});

export const assessmentRouter = Router();

assessmentRouter.post('/', (req, res: Response<AssessmentResponseModel>) => {
  const { rulesVersion, assessmentDate, answers } = validate(AssessmentRequestModel, req.body);
  if (rulesVersion !== RULES_VERSION) {
    throw new HttpError(409, 'Ankieta korzysta z innej wersji reguł. Odśwież stronę i oceń ponownie.', {
      rulesVersion: RULES_VERSION,
    });
  }
  const { errors, warnings, result, report } = assess(answersToSend(answers), assessmentDate);
  if (result === null || report === null) {
    throw new HttpError(400, 'Niepoprawne odpowiedzi w ankiecie', errors.map(errorDetail));
  }
  res.json({ result, report, warnings });
});
