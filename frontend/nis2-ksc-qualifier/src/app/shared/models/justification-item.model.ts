import type { Nis2Equivalent, RuleDescription, StatusLabel } from 'nis2-ksc-rules-engine';

export interface JustificationItem {
  id: string;
  title: string;
  status: StatusLabel;
  description: string;
  nis2: Nis2Equivalent | null;
  reason: string | null;
  rules: RuleDescription[];
}
