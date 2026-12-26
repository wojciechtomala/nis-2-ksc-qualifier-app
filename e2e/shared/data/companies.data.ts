import * as enterprises from '@shared/data/companies/enterprises.data';
import * as publicEntities from '@shared/data/companies/public-entities.data';
import * as specialCases from '@shared/data/companies/special-cases.data';
import type { Company } from '@shared/models/company.model';

export const COMPANIES: Readonly<Record<string, readonly Company[]>> = {
  Przedsiębiorcy: Object.values(enterprises),
  'Podmioty publiczne': Object.values(publicEntities),
  'Przypadki szczególne': Object.values(specialCases),
};
