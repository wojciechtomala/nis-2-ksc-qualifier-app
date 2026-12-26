import { Type } from 'class-transformer';
import { IsIn, IsObject, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import type { Answers, Definitions, Example, ResultStatus } from 'nis2-ksc-rules-engine';
import { AnswersSchema } from '../swagger/answers.decorator.js';
import { IsIsoDate } from '../validators/date.validator.js';
import { RESULT_STATUSES } from './codes.constants.js';
import { LegalActModel } from './legal-basis.model.js';

export class DefinitionsModel implements Definitions {
  @IsObject()
  @JSONSchema({ description: 'Stałe: wersja, daty, okresy, progi wielkości, kary i limity' })
  constants!: Definitions['constants'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Bloki ankiety' })
  blocks!: Definitions['blocks'];

  @IsObject()
  @JSONSchema({ description: 'Nazwane warunki, z których korzystają pytania i reguły' })
  conditions!: Definitions['conditions'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Pytania z odpowiedziami, pomocą i warunkami wyświetlania' })
  questions!: Definitions['questions'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Pytania sprawdzające do rodzajów działalności' })
  verificationQuestions!: Definitions['verificationQuestions'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Sektory z załączników 1 i 2 do ustawy' })
  sectors!: Definitions['sectors'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Organy właściwe do spraw cyberbezpieczeństwa' })
  authorities!: Definitions['authorities'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Rodzaje działalności z załączników' })
  activities!: Definitions['activities'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Sposoby ustalania statusu, np. według wielkości' })
  regimes!: Definitions['regimes'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Reguły z podstawą prawną' })
  rules!: Definitions['rules'];

  @IsObject()
  @JSONSchema({ description: 'Teksty wyniku i komunikaty walidacji' })
  messages!: Definitions['messages'];

  @IsObject({ each: true })
  @JSONSchema({ description: 'Obowiązki podmiotów kluczowych i ważnych' })
  obligations!: Definitions['obligations'];

  @ValidateNested({ each: true })
  @Type(() => LegalActModel)
  @JSONSchema({ description: 'Akty prawne' })
  legalActs!: LegalActModel[];

  @IsObject()
  @JSONSchema({
    description: 'Cytaty z przepisów. Kluczem jest oznaczenie przepisu',
    additionalProperties: { type: 'string' },
  })
  provisions!: Record<string, string>;
}

export class ExampleModel implements Example {
  @IsString()
  @JSONSchema({ description: 'Kod przykładu' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Nazwa fikcyjnej firmy' })
  name!: string;

  @IsString()
  @JSONSchema({ description: 'Co pokazuje przykład' })
  description!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Dzień oceny' })
  assessmentDate!: string;

  @IsIn(RESULT_STATUSES)
  @JSONSchema({ description: 'Status, który powinien wyjść' })
  status!: ResultStatus;

  @IsObject()
  @AnswersSchema('Klucz pytania i odpowiedź')
  answers!: Answers;
}

export class SurveyModel {
  @IsString()
  @JSONSchema({ description: 'Wersja reguł. Trzeba ją odesłać w `POST /assessment`' })
  rulesVersion!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Stan prawny, na który przygotowano reguły' })
  lawAsOf!: string;

  @ValidateNested()
  @Type(() => DefinitionsModel)
  @JSONSchema({
    description:
      'Dane, na których działa silnik reguł. Dokładną budowę tych zbiorów opisują typy w `rules-engine/src/types.ts`',
  })
  definitions!: DefinitionsModel;

  @ValidateNested({ each: true })
  @Type(() => ExampleModel)
  @JSONSchema({ description: 'Przykłady fikcyjnych firm' })
  examples!: ExampleModel[];
}
