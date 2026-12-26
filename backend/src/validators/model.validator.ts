import { getMetadataStorage, isObject, validateSync } from 'class-validator';
import { HttpError } from '../middleware/errors.js';
import type { ErrorDetailModel } from '../models/error.model.js';

type ModelClass<T extends object> = new () => T;

function modelFields(Model: ModelClass<object>): Set<string> {
  const metadata = getMetadataStorage().getTargetValidationMetadatas(Model, '', false, false);
  return new Set(metadata.map(({ propertyName }) => propertyName));
}

export function validate<T extends object>(Model: ModelClass<T>, data: unknown): T {
  const fields = modelFields(Model);
  const entries = Object.entries(isObject(data) ? data : {});
  const known = entries.filter(([field]) => fields.has(field));
  const unknown = entries.filter(([field]) => !fields.has(field));

  const model = Object.assign(new Model(), Object.fromEntries(known));
  const details: ErrorDetailModel[] = [
    ...validateSync(model, { stopAtFirstError: true }).map(({ property, constraints = {} }) => ({
      field: property,
      message: Object.values(constraints).join('. '),
    })),
    ...unknown.map(([field]) => ({ field, message: 'Nieznane pole' })),
  ];
  if (details.length > 0) throw new HttpError(400, 'Niepoprawne dane wejściowe', details);
  return model;
}
