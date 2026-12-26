import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsObject, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import type { GroupException, Report, ResultStatus, StatusLabel, TwoYearRule } from 'nis2-ksc-rules-engine';
import { schemaRef } from '../swagger/references.js';
import { IsIsoDate } from '../validators/date.validator.js';
import { IsNullable } from '../validators/nullable.validator.js';
import { GROUP_EXCEPTIONS, RESULT_STATUSES, TWO_YEAR_RULES } from './codes.constants.js';
import { LegalActModel, LegalTextModel, Nis2EquivalentModel, ProvisionModel, RuleModel } from './legal-basis.model.js';

export class StatusLabelModel implements StatusLabel {
  @IsIn(RESULT_STATUSES)
  @JSONSchema({ description: 'Kod statusu' })
  code!: ResultStatus;

  @IsString()
  @JSONSchema({ description: 'Nazwa statusu' })
  label!: string;
}

export class ReportStatusModel extends StatusLabelModel {
  @IsString()
  @JSONSchema({ description: 'Co ten status oznacza dla podmiotu' })
  message!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Oznaczenia przepisów' })
  provisions!: string[];
}

export class QuestionTextModel {
  @IsString()
  @JSONSchema({ description: 'Klucz pytania' })
  key!: string;

  @IsString()
  @JSONSchema({ description: 'Treść pytania' })
  text!: string;
}

export class AnswerTextModel extends QuestionTextModel {
  @IsString()
  @JSONSchema({ description: 'Treść odpowiedzi' })
  answer!: string;
}

export class StatusVariantModel {
  @ValidateNested({ each: true })
  @Type(() => AnswerTextModel)
  @JSONSchema({ description: 'Odpowiedzi na pytania, od których zależy status' })
  answers!: AnswerTextModel[];

  @ValidateNested()
  @Type(() => StatusLabelModel)
  @JSONSchema({ description: 'Status przy tych odpowiedziach' })
  status!: StatusLabelModel;
}

export class UndeterminedStatusModel {
  @ValidateNested({ each: true })
  @Type(() => StatusLabelModel)
  @JSONSchema({ description: 'Statusy, które wchodzą w grę' })
  possibleStatuses!: StatusLabelModel[];

  @ValidateNested({ each: true })
  @Type(() => QuestionTextModel)
  @JSONSchema({ description: 'Pytania, na które trzeba znać odpowiedź' })
  questions!: QuestionTextModel[];

  @ValidateNested({ each: true })
  @Type(() => StatusVariantModel)
  @JSONSchema({ description: 'Status dla każdej odpowiedzi na te pytania' })
  variants!: StatusVariantModel[];
}

export class ReportGroundModel {
  @IsString()
  @JSONSchema({ description: 'Klucz pytania' })
  question!: string;

  @IsString()
  @JSONSchema({ description: 'Treść pytania' })
  text!: string;

  @ValidateNested()
  @Type(() => StatusLabelModel)
  @JSONSchema({ description: 'Status, który daje ta podstawa' })
  status!: StatusLabelModel;

  @ValidateNested()
  @Type(() => RuleModel)
  @JSONSchema({ description: 'Zastosowana reguła' })
  rule!: RuleModel;
}

export class ReportActivityModel {
  @IsString()
  @JSONSchema({ description: 'Kod rodzaju działalności' })
  id!: string;

  @IsIn([1, 2])
  @JSONSchema({ description: 'Numer załącznika do ustawy' })
  annex!: 1 | 2;

  @IsString()
  @JSONSchema({ description: 'Sektor' })
  sector!: string;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Podsektor' })
  subsector!: string | null;

  @IsString()
  @JSONSchema({ description: 'Rodzaj działalności prostym językiem' })
  label!: string;

  @IsString()
  @JSONSchema({ description: 'Brzmienie z załącznika' })
  quote!: string;

  @ValidateNested()
  @Type(() => StatusLabelModel)
  @JSONSchema({ description: 'Status z tytułu tej działalności' })
  status!: StatusLabelModel;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Dlaczego działalność nie daje statusu' })
  reason!: string | null;

  @ValidateNested({ each: true })
  @Type(() => RuleModel)
  @JSONSchema({ description: 'Zastosowane reguły' })
  rules!: RuleModel[];

  @ValidateNested()
  @Type(() => Nis2EquivalentModel)
  @JSONSchema({ description: 'Odpowiednik w dyrektywie NIS2' })
  nis2!: Nis2EquivalentModel;
}

export class ReportSizeModel {
  @IsString()
  @JSONSchema({ description: 'Kategoria przyjęta do oceny' })
  category!: string;

  @IsString()
  @JSONSchema({ description: 'Kategoria wynikająca z podanych liczb' })
  fromData!: string;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Kategoria z danych własnych, gdy podmiot należy do grupy' })
  own!: string | null;

  @IsIn(TWO_YEAR_RULES)
  @JSONSchema({ description: 'Czy zasada dwóch kolejnych lat zmieniła kategorię' })
  twoYearRule!: TwoYearRule;

  @IsIn(GROUP_EXCEPTIONS)
  @JSONSchema({ description: 'Czy zastosowano wyjątek dla podmiotów z grupy' })
  groupException!: GroupException;
}

export class DeadlinesVariantModel extends LegalTextModel {
  @IsString()
  @JSONSchema({ description: 'Nazwa wariantu' })
  name!: string;
}

export class DeadlineDateModel {
  @IsString()
  @JSONSchema({ description: 'Czego dotyczy termin' })
  name!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Data' })
  date!: string;

  @IsString()
  @JSONSchema({ description: 'Data zapisana po polsku' })
  text!: string;

  @IsBoolean()
  @JSONSchema({ description: 'Czy termin minął przed dniem oceny' })
  passed!: boolean;
}

export class ReportDeadlinesModel {
  @ValidateNested()
  @Type(() => DeadlinesVariantModel)
  @JSONSchema({ description: 'Od czego są liczone terminy' })
  variant!: DeadlinesVariantModel;

  @ValidateNested()
  @Type(() => LegalTextModel)
  @JSONSchema({ description: 'Wpis do wykazu podmiotów' })
  registration!: LegalTextModel;

  @ValidateNested()
  @Type(() => LegalTextModel)
  @JSONSchema({ description: 'Kary pieniężne' })
  penalties!: LegalTextModel;

  @ValidateNested({ each: true })
  @Type(() => DeadlineDateModel)
  @JSONSchema({ description: 'Daty' })
  dates!: DeadlineDateModel[];
}

export class ObligationModel extends LegalTextModel {
  @IsString()
  @JSONSchema({ description: 'Kod obowiązku' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Nazwa obowiązku' })
  title!: string;

  @IsIsoDate()
  @IsNullable()
  @JSONSchema({ description: 'Termin' })
  deadline!: string | null;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Przepis dyrektywy NIS2' })
  nis2!: string | null;
}

export class ObligationsModel {
  @ValidateNested({ each: true })
  @Type(() => ObligationModel)
  @JSONSchema({ description: 'Obowiązki kierownictwa' })
  management!: ObligationModel[];

  @ValidateNested({ each: true })
  @Type(() => ObligationModel)
  @JSONSchema({ description: 'Obowiązki działu IT i osób od zgodności' })
  itCompliance!: ObligationModel[];
}

export class AnnotationModel {
  @IsString()
  @JSONSchema({ description: 'Kod adnotacji' })
  flag!: string;

  @IsString()
  @JSONSchema({ description: 'Nazwa adnotacji' })
  name!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Treść adnotacji' })
  texts!: string[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Oznaczenia przepisów' })
  provisions!: string[];
}

export class AuthorityModel {
  @IsString()
  @JSONSchema({ description: 'Nazwa organu' })
  name!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Oznaczenia przepisów' })
  provisions!: string[];
}

export class ReportModel implements Report {
  @IsString()
  @JSONSchema({ description: 'Wersja reguł' })
  rulesVersion!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Stan prawny, na który przygotowano reguły' })
  lawAsOf!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Dzień, na który policzono wynik' })
  assessmentDate!: string;

  @ValidateNested()
  @Type(() => ReportStatusModel)
  @JSONSchema({ description: 'Status podmiotu' })
  status!: ReportStatusModel;

  @IsString({ each: true })
  @JSONSchema({ description: 'Powody, dla których podmiot nie podlega ustawie' })
  reasons!: string[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Uwagi do wyniku' })
  notes!: string[];

  @ValidateNested()
  @Type(() => UndeterminedStatusModel)
  @IsNullable()
  @JSONSchema({ description: 'Od czego zależy wynik. `null`, gdy wynik jest ustalony' })
  undetermined!: UndeterminedStatusModel | null;

  @ValidateNested({ each: true })
  @Type(() => ReportGroundModel)
  @JSONSchema({ description: 'Podstawy statusu niezależne od rodzaju działalności' })
  grounds!: ReportGroundModel[];

  @ValidateNested({ each: true })
  @Type(() => ReportActivityModel)
  @JSONSchema({ description: 'Ocena każdego rodzaju działalności' })
  activities!: ReportActivityModel[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Rodzaje działalności do wniosku o wpis do wykazu' })
  activitiesForRegistration!: string[];

  @ValidateNested()
  @Type(() => ReportSizeModel)
  @IsNullable()
  @JSONSchema({ description: 'Wielkość podmiotu. `null`, gdy nie była potrzebna' })
  size!: ReportSizeModel | null;

  @ValidateNested()
  @Type(() => ReportDeadlinesModel)
  @IsNullable()
  @JSONSchema({ description: 'Terminy. `null`, gdy podmiot nie podlega ustawie albo wynik nie jest ustalony' })
  deadlines!: ReportDeadlinesModel | null;

  @ValidateNested()
  @Type(() => ObligationsModel)
  @JSONSchema({ description: 'Obowiązki podmiotu kluczowego albo ważnego' })
  obligations!: ObligationsModel;

  @ValidateNested({ each: true })
  @Type(() => AnnotationModel)
  @JSONSchema({ description: 'Adnotacje, np. o rozporządzeniu DORA' })
  annotations!: AnnotationModel[];

  @ValidateNested({ each: true })
  @Type(() => LegalTextModel)
  @JSONSchema({ description: 'Następne kroki' })
  nextSteps!: LegalTextModel[];

  @ValidateNested({ each: true })
  @Type(() => AuthorityModel)
  @JSONSchema({ description: 'Organy właściwe do spraw cyberbezpieczeństwa' })
  authorities!: AuthorityModel[];

  @ValidateNested({ each: true })
  @Type(() => RuleModel)
  @JSONSchema({ description: 'Wszystkie zastosowane reguły' })
  rules!: RuleModel[];

  @IsObject()
  @JSONSchema({
    description: 'Etykiety i cytaty przywołanych przepisów. Kluczem jest oznaczenie przepisu',
    additionalProperties: schemaRef(ProvisionModel),
  })
  provisions!: Record<string, ProvisionModel>;

  @ValidateNested({ each: true })
  @Type(() => LegalActModel)
  @JSONSchema({ description: 'Akty prawne, na których opierają się reguły' })
  sources!: LegalActModel[];

  @IsString()
  @JSONSchema({ description: 'Zastrzeżenie' })
  disclaimer!: string;
}
