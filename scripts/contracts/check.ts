import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readJson, readYaml, registry, schemaId } from './schema-registry';
import { semanticCheck } from './semantic-checks';

export function checkContracts(root = process.cwd()) {
  const baseline = readJson(resolve(root, 'contracts/baseline.json'));
  const api = readYaml(resolve(root, 'contracts/openapi.yaml'));
  const manifest = readJson(resolve(root, 'contracts/examples/manifest.json'));
  if (
    !api.openapi.startsWith('3.1.') ||
    api.info.version !== baseline.version ||
    manifest.baseline_version !== baseline.version
  )
    throw new Error('Invalid baseline version');
  const expected = new Set<string>();
  const expectedSchemas = new Map<string, string | null>();
  const schemaRef = (schema: any) =>
    schema?.$ref?.replace(/^\.\/schemas\//, '') ??
    (schema?.type === 'string' ? 'literal:string' : null);
  const ids = new Set<string>();
  let operations = 0;
  for (const methods of Object.values(api.paths) as any[]) {
    for (const op of Object.values(methods) as any[]) {
      if (!op.operationId || ids.has(op.operationId) || !op.responses)
        throw new Error('Invalid or duplicate operation');
      ids.add(op.operationId);
      operations++;
      if (op.requestBody)
        for (const direction of ['request', 'headers']) {
          expected.add(`${op.operationId}.${direction}`);
          expectedSchemas.set(
            `${op.operationId}.${direction}`,
            direction === 'headers'
              ? 'auth.schema.json#/$defs/MutationHeaders'
              : schemaRef(op.requestBody.content['application/json'].schema),
          );
        }
      for (const [status, response] of Object.entries(op.responses) as [string, any][]) {
        const representation =
          response.content?.['application/json']?.schema ??
          response.content?.['text/event-stream']?.schema;
        if (response['x-error-codes'])
          for (const code of response['x-error-codes']) {
            expected.add(`${op.operationId}.response.${status}.${code}`);
            expectedSchemas.set(
              `${op.operationId}.response.${status}.${code}`,
              schemaRef(representation),
            );
          }
        else {
          expected.add(`${op.operationId}.response.${status}`);
          expectedSchemas.set(`${op.operationId}.response.${status}`, schemaRef(representation));
        }
      }
    }
  }
  const { ajv, schemas } = registry(root);
  const eventDefs = schemas.find((s) => s.$id.endsWith('/events.schema.json')).$defs;
  const eventNames = Object.values(eventDefs)
    .filter((s: any) => s.properties?.type?.const)
    .map((s: any) => s.properties.type.const);
  for (const type of eventNames) expected.add(`event.${type}`);
  for (const [name, schema] of Object.entries(eventDefs) as [string, any][])
    if (schema.properties?.type?.const)
      expectedSchemas.set(
        `event.${schema.properties.type.const}`,
        `events.schema.json#/$defs/${name}`,
      );
  const seen = new Set<string>();
  const coverage = new Map<string, Set<string>>();
  for (const entry of manifest.cases) {
    if (seen.has(entry.id)) throw new Error(`Duplicate case ${entry.id}`);
    seen.add(entry.id);
    if (entry.baseline_version !== baseline.version || !expected.has(entry.variant))
      throw new Error('Invalid fixture baseline or coverage variant');
    if (!['valid', 'invalid'].includes(entry.expected)) throw new Error('Invalid expected verdict');
    if (entry.schema_ref !== expectedSchemas.get(entry.variant))
      throw new Error(`Schema reference does not match coverage variant: ${entry.variant}`);
    let valid: boolean;
    if (entry.schema_ref === null) valid = entry.absent_content === true;
    else {
      const file = resolve(root, 'contracts', entry.payload_file);
      if (!file.startsWith(resolve(root, 'contracts/examples') + '/'))
        throw new Error('Fixture path escapes examples');
      const value = readJson(file);
      if (entry.schema_ref === 'literal:string') valid = typeof value === 'string';
      else {
        const validator = ajv.getSchema(schemaId(entry.schema_ref));
        if (!validator) throw new Error(`Unknown schema ${entry.schema_ref}`);
        valid = validator(value) as boolean;
        if (valid) {
          try {
            semanticCheck(entry.schema_ref, value);
          } catch {
            valid = false;
          }
        }
      }
      const code = /\.response\.\d{3}\.([A-Z_]+)$/.exec(entry.variant)?.[1];
      if (code && value?.error?.code !== code) valid = false;
    }
    if (valid !== (entry.expected === 'valid'))
      throw new Error(`Unexpected verdict for ${entry.id}`);
    const set = coverage.get(entry.variant) ?? new Set<string>();
    set.add(entry.expected);
    coverage.set(entry.variant, set);
  }
  for (const key of expected)
    if (coverage.get(key)?.size !== 2)
      throw new Error(`Missing positive/negative coverage: ${key}`);
  const scenarios = new Set<string>();
  for (const scenario of manifest.scenarios) {
    if (scenarios.has(scenario.id)) throw new Error('Duplicate scenario');
    scenarios.add(scenario.id);
    const description = readJson(resolve(root, 'contracts', scenario.fixture));
    if (
      !description.name ||
      !description.initial_state ||
      !description.action ||
      !description.expected?.effects?.length ||
      !description.evidence_required
    )
      throw new Error('Incomplete scenario description');
  }
  for (const id of baseline.required_scenarios)
    if (!scenarios.has(id)) throw new Error(`Missing scenario coverage: ${id}`);
  return {
    operations,
    events: eventNames.length,
    cases: seen.size,
    scenarios: scenarios.size,
    version: baseline.version,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(checkContracts());
