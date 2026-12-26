import { Type } from 'class-transformer';
import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

export class ErrorModel {
  @IsString()
  @JSONSchema({ description: 'Komunikat dla użytkownika' })
  error!: string;
}

export class ServerErrorModel extends ErrorModel {
  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Treść wyjątku. Tylko przy `NODE_ENV=development`' })
  debug?: string;
}

export class ErrorDetailModel {
  @IsString()
  @JSONSchema({ description: 'Klucz pytania, np. `H4`, albo nazwa pola żądania' })
  field!: string;

  @IsOptional()
  @IsString()
  @JSONSchema({ description: 'Kod błędu z silnika reguł. Nie ma go przy błędach samego żądania' })
  code?: string;

  @IsString()
  @JSONSchema({ description: 'Co trzeba poprawić' })
  message!: string;
}

export class ValidationErrorModel extends ErrorModel {
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => ErrorDetailModel)
  @JSONSchema({ description: 'Lista błędów. Nie ma jej, gdy treść żądania nie jest JSON-em' })
  details?: ErrorDetailModel[];
}

export class RulesVersionModel {
  @IsString()
  @JSONSchema({ description: 'Wersja reguł, której używa API' })
  rulesVersion!: string;
}

export class RulesVersionErrorModel extends ErrorModel {
  @ValidateNested()
  @Type(() => RulesVersionModel)
  @JSONSchema({ description: 'Aktualna wersja reguł' })
  details!: RulesVersionModel;
}
