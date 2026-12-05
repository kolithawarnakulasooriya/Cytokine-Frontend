import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';

export const readJson = (path: string): any => JSON.parse(readFileSync(path, 'utf8'));
export const readYaml = (path: string): any => parse(readFileSync(path, 'utf8'));

export function registry(root = process.cwd()) {
  const ajv = new Ajv2020({ allErrors: true, strict: true, code: { source: true, esm: true } });
  addFormats(ajv);
  const dir = resolve(root, 'contracts/schemas');
  const schemas = readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => readJson(resolve(dir, name)));
  for (const schema of schemas) ajv.addSchema(schema);
  for (const schema of schemas) ajv.getSchema(schema.$id);
  return { ajv, schemas };
}

export function schemaId(ref: string) {
  return ref.startsWith('https:') ? ref : `https://cytokine.invalid/schemas/${ref}`;
}
