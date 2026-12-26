import type { Company } from '@shared/models/company.model';

export function company({ parts, ...details }: Company): Company {
  return { ...details, parts: { S: { S1: details.name, S3: true }, ...parts } };
}
