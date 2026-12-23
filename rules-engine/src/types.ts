export type SizeCategory = 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE';
export type Status = 'ESSENTIAL' | 'IMPORTANT' | 'OTHER_MEMBER_STATE' | 'NOT_COVERED';
export type ResultStatus = Status | 'UNDETERMINED';
export type Country = 'PL' | 'OTHER_EU';
export type QuestionType = 'singleChoice' | 'multipleChoice' | 'number' | 'date' | 'text' | 'confirmation';
export type TwoYearRule = 'NO_CHANGE' | 'KEPT' | 'CHANGED' | 'UNKNOWN';
export type GroupException = 'NONE' | 'APPLIED' | 'UNCERTAIN';
export type DeadlineVariant = 'FROM_START' | 'LATER' | 'OES' | 'DECISION' | 'DEFENCE_DECISION' | 'UNKNOWN';
export type RegistrationCode =
  | 'REGISTERED'
  | 'APPLICATION_SUBMITTED'
  | 'EX_OFFICIO'
  | 'BY_DECISION'
  | 'BY_DECISION_OVERDUE'
  | 'SELF_REGISTRATION_ON_TIME'
  | 'SELF_REGISTRATION_OVERDUE'
  | 'APPLICATION'
  | 'APPLICATION_OVERDUE'
  | 'PER_DEFENCE_DECISION'
  | 'UNKNOWN';
export type DeadlineKind = 'registration' | 'obligations' | 'audit' | 'penalties';
export type Origin = 'DECISION' | 'OES' | 'STATUTE';

export type Answer = string | number | boolean | string[];
export type Answers = Record<string, Answer>;

export interface QuestionCondition {
  question: string;
  equals?: string;
  notEquals?: string;
  oneOf?: string[];
  noneOf?: string[];
  contains?: string;
  greaterThan?: string;
  olderThan?: string;
}

export type Condition =
  | QuestionCondition
  | { always: true }
  | { named: string }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { activity: string }
  | { activityInGroup: string }
  | { activityOutsideGroup: string }
  | { categoryDiffersFrom: string }
  | { preliminaryResult: 'REJECTED_BY_SIZE' }
  | { status: ResultStatus[] }
  | { qualifying: { activity?: string; group?: string; outsideGroup?: string; status?: Status } }
  | { category: SizeCategory[] }
  | { reason: string[] }
  | { flag: string }
  | { registration: RegistrationCode[] }
  | { groupException: GroupException }
  | { twoYearRule: TwoYearRule[] }
  | { warning: string[] }
  | { before: string };

export interface Rejection {
  rule: string;
  reason: string;
}

export interface Ending {
  status: Status;
  rule: string;
  reason?: string;
}

export interface Jurisdiction {
  country: Country;
  rule: string;
}

export interface Effect {
  ending?: Ending;
  grants?: { status: Status; rule: string; origin: Origin };
  activities?: string[];
  rules?: string[];
  setAnswer?: { question: string; value: string };
  rejection?: Rejection;
  regime?: string;
  group?: string;
  jurisdiction?: Jurisdiction;
  noMatch?: Rejection;
  variants?: string[];
}

export interface AnswerOption {
  code: string;
  label: string;
  description?: string;
  quote?: string;
  group?: string;
  exclusive?: boolean;
  effect?: Effect;
}

export interface Help {
  text: string;
  legalBasis: string[];
  rules: string[];
}

export interface NumberRange {
  min: number;
  max: number;
  decimals: number;
  exclusiveMin?: boolean;
}

export interface DateRange {
  from?: string;
  to?: string;
}

export interface Question {
  id: string;
  block: string;
  type: QuestionType;
  text: string;
  required: boolean;
  affectsStatus: boolean;
  persistent: boolean;
  condition?: Condition;
  options?: AnswerOption[];
  optionsSource?: 'SECTORS' | 'SECTOR_ACTIVITIES';
  perSectorOf?: string;
  perActivity?: boolean;
  concernsActivity?: string;
  localOnly?: boolean;
  maxLength?: number;
  range?: NumberRange;
  dateRange?: DateRange;
  missingMessage?: string;
  suggestions?: { condition: Condition; value: string }[];
  help?: Help;
}

export interface Block {
  id: string;
  name: string;
  description: string;
}

export interface Nis2Equivalent {
  item?: string;
  rule?: string;
  article?: string;
  plus: boolean;
  note?: string;
}

export interface Activity {
  id: string;
  annex: 1 | 2;
  sector: string;
  subsector?: string;
  label: string;
  hint?: string;
  quote: string;
  change?: { from: string; quote: string; label: string };
  definition?: string;
  regime: string;
  nonEntrepreneurRegime: string;
  rule?: string;
  verificationQuestions: string[];
  groups: string[];
  nis2: Nis2Equivalent;
  authority: string;
}

export interface Sector {
  id: string;
  annex: 1 | 2;
  name: string;
  label: string;
  inSurvey: boolean;
  directActivity?: string;
  hint?: string;
}

export interface Authority {
  id: string;
  name: string;
  legalBasis: string[];
  yields?: { condition: Condition; legalBasis: string[] };
}

export interface RegimeResult {
  status: Status;
  rule?: string;
  reason?: string;
}

export interface Regime {
  id: string;
  description: string;
  sizeDependent: boolean;
  fixed?: RegimeResult;
  byCategory?: Record<SizeCategory, RegimeResult>;
  byAnswer?: { question: string; results: Record<string, RegimeResult> };
}

export interface Rule {
  id: string;
  name: string;
  effect: string;
  legalBasis: string[];
  nis2?: Nis2Equivalent;
  source?: string;
  condition?: Condition;
}

export interface LegalAct {
  id: string;
  shortName: string;
  name: string;
  publication?: string;
  url?: string;
  note?: string;
}

export interface ConditionalText {
  condition?: Condition;
  text: string;
  legalBasis?: string[];
}

export interface Flag {
  id: string;
  name: string;
  condition: Condition;
  texts: ConditionalText[];
  rules: string[];
  legalBasis: string[];
}

export interface Obligation {
  id: string;
  title: string;
  audience: 'MANAGEMENT' | 'IT_COMPLIANCE';
  deadline?: DeadlineKind;
  condition?: Condition;
  nis2?: string;
  variants: ConditionalText[];
}

export interface StatusDescription {
  id: ResultStatus;
  rank: number | null;
  label: string;
  message: string;
  legalBasis: string[];
}

export interface ReasonDescription {
  id: string;
  message: string;
  onlyWithoutActivities?: boolean;
  variants?: { condition: Condition; text: string }[];
}

export interface CodeDescription<K extends string = string> {
  id: K;
  name?: string;
  text: string;
  legalBasis: string[];
}

export interface Messages {
  statuses: StatusDescription[];
  reasons: ReasonDescription[];
  categories: { id: SizeCategory; label: string }[];
  flags: Flag[];
  deadlines: {
    variants: CodeDescription<DeadlineVariant>[];
    registration: CodeDescription<RegistrationCode>[];
    penalties: { name: string; text: string; legalBasis: string[] };
    dates: { id: 'registrationDue' | 'obligationsDue' | 'auditDue' | 'penaltiesFrom'; name: string }[];
  };
  validation: {
    messages: Record<string, string>;
    consistency: { code: string; question: string; condition: Condition; message: string }[];
  };
  notes: Record<string, string>;
  nextSteps: ConditionalText[];
  disclaimer: string;
}

export interface SizeThreshold {
  headcountBelow: number;
  turnoverUpTo: number;
  balanceSheetUpTo: number;
}

export interface Penalty {
  amountEur: number;
  revenuePercent: number;
  minimumPln: number;
  baseWithoutRevenueEur: number;
}

export interface Constants {
  RULES_VERSION: string;
  LAW_AS_OF: string;
  dates: Record<string, string>;
  periods: Record<string, number>;
  sizeThresholds: Record<Exclude<SizeCategory, 'LARGE'>, SizeThreshold>;
  penalties: {
    ESSENTIAL: Penalty;
    IMPORTANT: Penalty;
    SPECIAL_PLN: number;
    MANAGER_PERCENT: number;
    PUBLIC_MANAGER_PERCENT: number;
  };
  limits: { DONT_KNOW: number; REQUEST_KB: number };
  REGISTER_URL: string;
}

export interface Example {
  id: string;
  name: string;
  description: string;
  assessmentDate: string;
  status: ResultStatus;
  answers: Answers;
}

export interface VisibleOption {
  code: string;
  label: string;
  description?: string;
  quote?: string;
  group?: string;
  exclusive: boolean;
}

export interface VisibleQuestion {
  key: string;
  id: string;
  block: string;
  type: QuestionType;
  text: string;
  concerns: string[];
  required: boolean;
  affectsStatus: boolean;
  persistent: boolean;
  localOnly: boolean;
  options: VisibleOption[];
  range: NumberRange | null;
  dateRange: { from: string | null; to: string | null } | null;
  maxLength: number | null;
  suggestion: string | null;
  help: Help | null;
}

export interface ValidationIssue {
  question: string | null;
  code: string;
  message: string;
}

export interface Correction {
  question: string;
  from: Answer | null;
  to: Answer;
  message: string;
}

export interface SurveyState {
  assessmentDate: string;
  questions: VisibleQuestion[];
  answers: Answers;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  corrections: Correction[];
  endedEarly: boolean;
  complete: boolean;
  dontKnow: { count: number; limit: number };
  categoryFromData: SizeCategory | null;
}

export interface Ground {
  question: string;
  status: Status;
  rule: string;
}

export interface ActivityAssessment {
  activity: string;
  status: ResultStatus;
  reason: string | null;
  rules: string[];
}

export interface Size {
  fromData: SizeCategory;
  established: SizeCategory;
  own: SizeCategory | null;
  twoYearRule: TwoYearRule;
  groupException: GroupException;
}

export interface Deadlines {
  variant: DeadlineVariant;
  registration: RegistrationCode;
  countedFrom: string | null;
  registrationDue: string | null;
  obligationsDue: string | null;
  auditDue: string | null;
  penaltiesFrom: string;
}

export interface ResultVariant {
  answers: Record<string, string>;
  status: Status;
}

export interface Result {
  rulesVersion: string;
  assessmentDate: string;
  status: ResultStatus;
  sizeCategory: SizeCategory | null;
  size: Size | null;
  grounds: Ground[];
  activities: ActivityAssessment[];
  activitiesForRegistration: string[];
  rules: string[];
  reasons: string[];
  flags: string[];
  deadlines: Deadlines | null;
  nbpRate: { date: string; rate: number } | null;
  notes: { code: string; questions: string[] }[];
  possibleStatuses: Status[];
  decidingQuestions: string[];
  variants: ResultVariant[];
}

export interface ProvisionDescription {
  reference: string;
  act: string;
  label: string;
  quote: string | null;
}

export interface RuleDescription {
  id: string;
  name: string;
  provisions: string[];
  nis2: Nis2Equivalent | null;
}

export interface StatusLabel {
  code: ResultStatus;
  label: string;
}

export interface Report {
  rulesVersion: string;
  lawAsOf: string;
  assessmentDate: string;
  status: StatusLabel & { message: string; provisions: string[] };
  reasons: string[];
  notes: string[];
  undetermined: {
    possibleStatuses: StatusLabel[];
    questions: { key: string; text: string }[];
    variants: { answers: { key: string; text: string; answer: string }[]; status: StatusLabel }[];
  } | null;
  grounds: { question: string; text: string; status: StatusLabel; rule: RuleDescription }[];
  activities: {
    id: string;
    annex: 1 | 2;
    sector: string;
    subsector: string | null;
    label: string;
    quote: string;
    status: StatusLabel;
    reason: string | null;
    rules: RuleDescription[];
    nis2: Nis2Equivalent;
  }[];
  activitiesForRegistration: string[];
  size: {
    category: string;
    fromData: string;
    own: string | null;
    twoYearRule: TwoYearRule;
    groupException: GroupException;
  } | null;
  deadlines: {
    variant: { name: string; text: string; provisions: string[] };
    registration: { text: string; provisions: string[] };
    penalties: { text: string; provisions: string[] };
    dates: { name: string; date: string; text: string; passed: boolean }[];
  } | null;
  obligations: Record<
    'management' | 'itCompliance',
    { id: string; title: string; text: string; deadline: string | null; provisions: string[]; nis2: string | null }[]
  >;
  annotations: { flag: string; name: string; texts: string[]; provisions: string[] }[];
  nextSteps: { text: string; provisions: string[] }[];
  authorities: { name: string; provisions: string[] }[];
  rules: RuleDescription[];
  provisions: Record<string, ProvisionDescription>;
  sources: LegalAct[];
  disclaimer: string;
}

export interface Assessment {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  result: Result | null;
  report: Report | null;
}
