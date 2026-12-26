import { ValidateIf } from 'class-validator';

export function IsNullable(): PropertyDecorator {
  return ValidateIf((_model, value) => value !== null);
}
