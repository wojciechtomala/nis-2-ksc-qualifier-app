import { Type } from 'class-transformer';
import { IsIn, IsObject, IsPositive, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import type {
  ActivityAssessment,
  Deadlines,
  DeadlineVariant,
  Ground,
  GroupException,
  RegistrationCode,
  Result,
  ResultStatus,
  ResultVariant,
  Size,
  SizeCategory,
  Status,
  TwoYearRule,
} from 'nis2-ksc-rules-engine';
import { IsIsoDate } from '../validators/date.validator.js';
import { IsNullable } from '../validators/nullable.validator.js';
import {
  DEADLINE_VARIANTS,
  GROUP_EXCEPTIONS,
  REGISTRATION_CODES,
  RESULT_STATUSES,
  SIZE_CATEGORIES,
  STATUSES,
  TWO_YEAR_RULES,
} from './codes.constants.js';

export class SizeModel implements Size {
  @IsIn(SIZE_CATEGORIES)
  @JSONSchema({ description: 'Kategoria wynikająca z podanych liczb' })
  fromData!: SizeCategory;

  @IsIn(SIZE_CATEGORIES)
  @JSONSchema({ description: 'Kategoria przyjęta do oceny, po zasadzie dwóch kolejnych lat' })
  established!: SizeCategory;

  @IsIn(SIZE_CATEGORIES)
  @IsNullable()
  @JSONSchema({ description: 'Kategoria z danych własnych, gdy podmiot należy do grupy' })
  own!: SizeCategory | null;

  @IsIn(TWO_YEAR_RULES)
  @JSONSchema({ description: 'Czy zasada dwóch kolejnych lat zmieniła kategorię' })
  twoYearRule!: TwoYearRule;

  @IsIn(GROUP_EXCEPTIONS)
  @JSONSchema({ description: 'Czy zastosowano wyjątek dla podmiotów z grupy' })
  groupException!: GroupException;
}

export class GroundModel implements Ground {
  @IsString()
  @JSONSchema({ description: 'Klucz pytania' })
  question!: string;

  @IsIn(STATUSES)
  @JSONSchema({ description: 'Status, który daje ta podstawa' })
  status!: Status;

  @IsString()
  @JSONSchema({ description: 'Kod reguły' })
  rule!: string;
}

export class ActivityAssessmentModel implements ActivityAssessment {
  @IsString()
  @JSONSchema({ description: 'Kod rodzaju działalności z załącznika do ustawy' })
  activity!: string;

  @IsIn(RESULT_STATUSES)
  @JSONSchema({ description: 'Status z tytułu tej działalności' })
  status!: ResultStatus;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Kod powodu, dla którego działalność nie daje statusu' })
  reason!: string | null;

  @IsString({ each: true })
  @JSONSchema({ description: 'Kody zastosowanych reguł' })
  rules!: string[];
}

export class DeadlinesModel implements Deadlines {
  @IsIn(DEADLINE_VARIANTS)
  @JSONSchema({ description: 'Od czego są liczone terminy' })
  variant!: DeadlineVariant;

  @IsIn(REGISTRATION_CODES)
  @JSONSchema({ description: 'Sytuacja we wpisie do wykazu podmiotów' })
  registration!: RegistrationCode;

  @IsIsoDate()
  @IsNullable()
  @JSONSchema({ description: 'Dzień, od którego biegną terminy, gdy nie są wspólne dla wszystkich' })
  countedFrom!: string | null;

  @IsIsoDate()
  @IsNullable()
  @JSONSchema({ description: 'Termin wniosku o wpis do wykazu' })
  registrationDue!: string | null;

  @IsIsoDate()
  @IsNullable()
  @JSONSchema({ description: 'Termin wdrożenia obowiązków' })
  obligationsDue!: string | null;

  @IsIsoDate()
  @IsNullable()
  @JSONSchema({ description: 'Termin pierwszego audytu' })
  auditDue!: string | null;

  @IsIsoDate()
  @JSONSchema({ description: 'Dzień, od którego grożą kary pieniężne' })
  penaltiesFrom!: string;
}

export class UsedRateModel {
  @IsIsoDate()
  @JSONSchema({ description: 'Dzień bilansowy' })
  date!: string;

  @IsPositive()
  @JSONSchema({ description: 'Kurs euro w złotych' })
  rate!: number;
}

export class NoteModel {
  @IsString()
  @JSONSchema({ description: 'Kod uwagi' })
  code!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Klucze pytań, których dotyczy' })
  questions!: string[];
}

export class ResultVariantModel implements ResultVariant {
  @IsObject()
  @JSONSchema({
    description: 'Klucz pytania i kod odpowiedzi',
    additionalProperties: { type: 'string' },
  })
  answers!: Record<string, string>;

  @IsIn(STATUSES)
  @JSONSchema({ description: 'Status przy tych odpowiedziach' })
  status!: Status;
}

export class ResultModel implements Result {
  @IsString()
  @JSONSchema({ description: 'Wersja reguł' })
  rulesVersion!: string;

  @IsIsoDate()
  @JSONSchema({ description: 'Dzień, na który policzono wynik' })
  assessmentDate!: string;

  @IsIn(RESULT_STATUSES)
  @JSONSchema({
    description:
      '`ESSENTIAL`: podmiot kluczowy, `IMPORTANT`: podmiot ważny, `OTHER_MEMBER_STATE`: podlega przepisom innego państwa UE, `NOT_COVERED`: nie podlega, `UNDETERMINED`: zależy od odpowiedzi „nie wiem”',
  })
  status!: ResultStatus;

  @IsIn(SIZE_CATEGORIES)
  @IsNullable()
  @JSONSchema({ description: 'Przyjęta kategoria wielkości. `null`, gdy wielkość nie była potrzebna' })
  sizeCategory!: SizeCategory | null;

  @ValidateNested()
  @Type(() => SizeModel)
  @IsNullable()
  @JSONSchema({ description: 'Jak ustalono wielkość' })
  size!: SizeModel | null;

  @ValidateNested({ each: true })
  @Type(() => GroundModel)
  @JSONSchema({ description: 'Podstawy statusu niezależne od rodzaju działalności, np. decyzja organu' })
  grounds!: GroundModel[];

  @ValidateNested({ each: true })
  @Type(() => ActivityAssessmentModel)
  @JSONSchema({ description: 'Ocena każdego rodzaju działalności' })
  activities!: ActivityAssessmentModel[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Kody działalności do wniosku o wpis do wykazu' })
  activitiesForRegistration!: string[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Kody wszystkich zastosowanych reguł' })
  rules!: string[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Kody powodów, dla których podmiot nie podlega ustawie' })
  reasons!: string[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Kody adnotacji' })
  flags!: string[];

  @ValidateNested()
  @Type(() => DeadlinesModel)
  @IsNullable()
  @JSONSchema({ description: 'Terminy. `null`, gdy podmiot nie podlega ustawie albo wynik nie jest ustalony' })
  deadlines!: DeadlinesModel | null;

  @ValidateNested()
  @Type(() => UsedRateModel)
  @IsNullable()
  @JSONSchema({ description: 'Kurs użyty do przeliczenia kwot. `null`, gdy kwoty podano w euro' })
  nbpRate!: UsedRateModel | null;

  @ValidateNested({ each: true })
  @Type(() => NoteModel)
  @JSONSchema({ description: 'Uwagi do wyniku' })
  notes!: NoteModel[];

  @IsIn(STATUSES, { each: true })
  @JSONSchema({ description: 'Możliwe statusy. Jeden, gdy wynik jest ustalony' })
  possibleStatuses!: Status[];

  @IsString({ each: true })
  @JSONSchema({ description: 'Klucze pytań, od których zależy status' })
  decidingQuestions!: string[];

  @ValidateNested({ each: true })
  @Type(() => ResultVariantModel)
  @JSONSchema({ description: 'Status dla każdej odpowiedzi na te pytania' })
  variants!: ResultVariantModel[];
}
