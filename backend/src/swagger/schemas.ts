import { defaultMetadataStorage } from 'class-transformer/cjs/storage.js';
import { IS_OPTIONAL, ValidationTypes } from 'class-validator';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import '../models/assessment.model.js';
import '../models/error.model.js';
import '../models/euro-rate.model.js';
import '../models/health.model.js';
import '../models/survey.model.js';
import { IS_ISO_DATE } from '../validators/date.validator.js';
import { SCHEMAS_POINTER } from './references.js';

type Schema = ReturnType<typeof validationMetadatasToSchemas>[string];

interface PropertySchema {
  description?: string;
  example?: unknown;
  [keyword: string]: unknown;
}

function propertySchema({ nullable, description, ...schema }: Schema): PropertySchema {
  return nullable ? { description, anyOf: [schema, { type: 'null' }] } : { description, ...schema };
}

function modelSchema({ properties = {}, required = [], ...schema }: Schema) {
  const fields = Object.entries(properties as Record<string, Schema>);
  return {
    ...schema,
    properties: Object.fromEntries(fields.map(([name, property]) => [name, propertySchema(property)])),
    required: fields.filter(([name, { nullable }]) => nullable || required.includes(name)).map(([name]) => name),
    additionalProperties: false,
  };
}

export type ModelSchema = ReturnType<typeof modelSchema>;

const generated = validationMetadatasToSchemas({
  classTransformerMetadataStorage: defaultMetadataStorage,
  refPointerPrefix: SCHEMAS_POINTER,
  additionalConverters: {
    [IS_ISO_DATE]: { type: 'string', format: 'date' },
    [ValidationTypes.CONDITIONAL_VALIDATION]: ({ name }) => (name === IS_OPTIONAL ? {} : { nullable: true }),
  },
});

export const schemas = Object.fromEntries(Object.entries(generated).map(([name, schema]) => [name, modelSchema(schema)]));
