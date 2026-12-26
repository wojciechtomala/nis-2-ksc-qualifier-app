export type Answer = true | string | readonly string[];

export type Answers = Readonly<Record<string, Answer>>;

export interface ExpectedResult {
  readonly status: string;
  readonly explanation: string;
  readonly statuses: Readonly<Record<string, string>>;
  readonly legalBasis: readonly string[];
  readonly size: readonly string[];
  readonly deadlines: Readonly<Record<string, string>>;
  readonly annotations: readonly string[];
}

export interface Company {
  readonly name: string;
  readonly description: string;
  readonly parts: Readonly<Record<string, Answers>>;
  readonly result: ExpectedResult;
}
