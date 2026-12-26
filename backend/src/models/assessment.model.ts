import { Type } from 'class-transformer';
import { IsObject, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import type { ValidationIssue } from 'nis2-ksc-rules-engine';
import { AnswersSchema } from '../swagger/answers.decorator.js';
import { IsIsoDate, IsNotAfter } from '../validators/date.validator.js';
import { IsNullable } from '../validators/nullable.validator.js';
import { ReportModel } from './report.model.js';
import { ResultModel } from './result.model.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const tomorrow = () => new Date(Date.now() + DAY_MS).toISOString().slice(0, 10);

export class AssessmentRequestModel {
  @IsString({ message: 'Podaj wersję reguł' })
  @JSONSchema({ description: 'Wersja reguł, z której korzysta ankieta. Podaje ją `GET /survey`' })
  rulesVersion!: string;

  @IsNotAfter(tomorrow, 'Data oceny nie może być z przyszłości')
  @IsIsoDate()
  @JSONSchema({ description: 'Dzień, na który jest liczony wynik' })
  assessmentDate!: string;

  @IsObject({ message: 'Podaj odpowiedzi z ankiety' })
  @AnswersSchema(
    'Klucz pytania i odpowiedź: kod, lista kodów, liczba, data albo potwierdzenie. API pomija nazwę podmiotu (`S1`) i opis działalności (`S2`)',
  )
  answers!: Record<string, unknown>;
}

export class ValidationIssueModel implements ValidationIssue {
  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Klucz pytania albo `null`, gdy uwaga dotyczy całej ankiety' })
  question!: string | null;

  @IsString()
  @JSONSchema({ description: 'Kod uwagi' })
  code!: string;

  @IsString()
  @JSONSchema({ description: 'Treść uwagi' })
  message!: string;
}

export class AssessmentResponseModel {
  @ValidateNested()
  @Type(() => ResultModel)
  @JSONSchema({ description: 'Wynik w kodach, do dalszego przetwarzania' })
  result!: ResultModel;

  @ValidateNested()
  @Type(() => ReportModel)
  @JSONSchema({ description: 'Ten sam wynik opisany słowami, z podstawą prawną' })
  report!: ReportModel;

  @ValidateNested({ each: true })
  @Type(() => ValidationIssueModel)
  @JSONSchema({ description: 'Uwagi do odpowiedzi, które nie blokują oceny' })
  warnings!: ValidationIssueModel[];
}
