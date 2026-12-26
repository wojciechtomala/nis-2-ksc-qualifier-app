import { IsPositive, IsString } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';
import { formatDate } from 'nis2-ksc-rules-engine';
import { FIRST_TABLE_DATE, todayInPoland } from '../services/nbp.js';
import { IsIsoDate, IsNotAfter, IsNotBefore } from '../validators/date.validator.js';

export class EuroRateQueryModel {
  @IsNotAfter(todayInPoland, 'Data nie może być z przyszłości')
  @IsNotBefore(FIRST_TABLE_DATE, `NBP udostępnia kursy od ${formatDate(FIRST_TABLE_DATE)}`)
  @IsIsoDate()
  @JSONSchema({ description: 'Dzień bilansowy', example: '2025-12-31' })
  date!: string;
}

export class EuroRateModel {
  @IsIsoDate()
  @JSONSchema({ description: 'Dzień z zapytania' })
  date!: string;

  @IsPositive()
  @JSONSchema({ description: 'Średni kurs euro w złotych' })
  rate!: number;

  @IsIsoDate()
  @JSONSchema({ description: 'Dzień tabeli, z której pochodzi kurs' })
  tableDate!: string;

  @IsString()
  @JSONSchema({ description: 'Numer tabeli A' })
  tableNumber!: string;
}
