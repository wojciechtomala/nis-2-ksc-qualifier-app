export interface AssessmentRequest {
  readonly rulesVersion: string;
  readonly assessmentDate: string;
  readonly answers: Readonly<Record<string, unknown>>;
}
