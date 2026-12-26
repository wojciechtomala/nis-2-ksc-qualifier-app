import { JSONSchema } from 'class-validator-jsonschema';

export function AnswersSchema(description: string) {
  return JSONSchema({
    description,
    additionalProperties: {
      anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }, { type: 'array', items: { type: 'string' } }],
    },
  });
}
