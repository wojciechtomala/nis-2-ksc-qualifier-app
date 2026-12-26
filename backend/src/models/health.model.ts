import { IsIn, IsInt, IsString } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

export class HealthModel {
  @IsIn(['ok'])
  @JSONSchema({ description: 'Stan API' })
  status!: 'ok';

  @IsInt()
  @JSONSchema({ description: 'Liczba sekund od uruchomienia' })
  uptime!: number;

  @IsString()
  @JSONSchema({ description: 'Czas na serwerze (UTC)', format: 'date-time' })
  timestamp!: string;
}
