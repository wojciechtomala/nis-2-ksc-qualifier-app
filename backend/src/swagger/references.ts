export const SCHEMAS_POINTER = '#/components/schemas/';

export const schemaRef = ({ name }: { name: string }) => ({ $ref: `${SCHEMAS_POINTER}${name}` });
