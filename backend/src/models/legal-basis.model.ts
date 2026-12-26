import { Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, IsUrl, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import type { LegalAct, Nis2Equivalent, ProvisionDescription, RuleDescription } from 'nis2-ksc-rules-engine';
import { IsNullable } from '../validators/nullable.validator.js';

export class Nis2EquivalentModel implements Nis2Equivalent {
  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Punkt załącznika do dyrektywy' })
  item?: string;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Kod zasady z opracowania dyrektywy' })
  rule?: string;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Artykuł dyrektywy' })
  article?: string;

  @IsBoolean()
  @JSONSchema({ description: 'Czy ustawa idzie dalej niż dyrektywa' })
  plus!: boolean;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Czym ustawa różni się od dyrektywy' })
  note?: string;
}

export class RuleModel implements RuleDescription {
  @IsString()
  @JSONSchema({ description: 'Kod reguły' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Nazwa reguły' })
  name!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Oznaczenia przepisów. Etykiety i cytaty są w polu `provisions` raportu' })
  provisions!: string[];

  @ValidateNested()
  @Type(() => Nis2EquivalentModel)
  @IsNullable()
  @JSONSchema({ description: 'Odpowiednik w dyrektywie NIS2' })
  nis2!: Nis2EquivalentModel | null;
}

export class ProvisionModel implements ProvisionDescription {
  @IsString()
  @JSONSchema({ description: 'Oznaczenie przepisu' })
  reference!: string;

  @IsString()
  @JSONSchema({ description: 'Kod aktu prawnego' })
  act!: string;

  @IsString()
  @JSONSchema({ description: 'Przepis zapisany słownie' })
  label!: string;

  @IsString()
  @IsNullable()
  @JSONSchema({ description: 'Cytat z przepisu' })
  quote!: string | null;
}

export class LegalActModel implements LegalAct {
  @IsString()
  @JSONSchema({ description: 'Kod aktu prawnego' })
  id!: string;

  @IsString()
  @JSONSchema({ description: 'Nazwa skrócona' })
  shortName!: string;

  @IsString()
  @JSONSchema({ description: 'Pełna nazwa' })
  name!: string;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Miejsce publikacji' })
  publication?: string;

  @IsOptional()
  @IsUrl()
  @JSONSchema({ description: 'Adres aktu w internecie', format: 'uri' })
  url?: string;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Uwagi, np. o zmianach' })
  note?: string;
}

export class LegalTextModel {
  @IsString()
  @JSONSchema({ description: 'Treść' })
  text!: string;

  @IsString({ each: true })
  @JSONSchema({ description: 'Oznaczenia przepisów' })
  provisions!: string[];
}
