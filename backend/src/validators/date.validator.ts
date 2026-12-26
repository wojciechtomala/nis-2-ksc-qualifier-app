import { ValidateBy } from 'class-validator';
import { isValidDate } from 'nis2-ksc-rules-engine';

export const IS_ISO_DATE = 'isIsoDate';

export function IsIsoDate(): PropertyDecorator {
  return ValidateBy({
    name: IS_ISO_DATE,
    validator: {
      validate: (value) => typeof value === 'string' && isValidDate(value),
      defaultMessage: () => 'Podaj datę w formacie RRRR-MM-DD',
    },
  });
}

export function IsNotBefore(date: string, message: string): PropertyDecorator {
  return ValidateBy({
    name: 'isNotBefore',
    validator: { validate: (value) => value >= date, defaultMessage: () => message },
  });
}

export function IsNotAfter(date: () => string, message: string): PropertyDecorator {
  return ValidateBy({
    name: 'isNotAfter',
    validator: { validate: (value) => value <= date(), defaultMessage: () => message },
  });
}
