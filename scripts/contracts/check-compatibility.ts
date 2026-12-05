import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readJson, readYaml } from './schema-registry';

type Verdict = 'compatible' | 'review-required' | 'breaking';
const combine = (values: string[]): Verdict =>
  values.includes('breaking')
    ? 'breaking'
    : values.includes('review-required')
      ? 'review-required'
      : 'compatible';

export function compareSchemas(
  previous: any,
  candidate: any,
  direction: 'request' | 'response',
): string {
  if (JSON.stringify(previous) === JSON.stringify(candidate)) return 'compatible';
  if (previous.type && JSON.stringify(previous.type) !== JSON.stringify(candidate.type))
    return 'breaking';
  const before: string[] = previous.required ?? [];
  const after: string[] = candidate.required ?? [];
  if (
    direction === 'request'
      ? after.some((key) => !before.includes(key))
      : before.some((key) => !after.includes(key))
  )
    return 'breaking';
  if (
    previous.enum &&
    candidate.enum &&
    (direction === 'request'
      ? previous.enum.some((v: unknown) => !candidate.enum.includes(v))
      : candidate.enum.some((v: unknown) => !previous.enum.includes(v)))
  )
    return 'breaking';
  if (
    direction === 'request' &&
    ((candidate.maxLength !== undefined &&
      candidate.maxLength < (previous.maxLength ?? Infinity)) ||
      (candidate.minimum !== undefined && candidate.minimum > (previous.minimum ?? -Infinity)))
  )
    return 'breaking';
  if (previous.properties && candidate.properties) {
    const results: string[] = [];
    for (const [name, property] of Object.entries(previous.properties)) {
      if (!(name in candidate.properties)) {
        results.push(
          direction === 'request' && candidate.additionalProperties === false
            ? 'breaking'
            : 'review-required',
        );
        continue;
      }
      results.push(compareSchemas(property, candidate.properties[name], direction));
    }
    const supported = [
      'type',
      'required',
      'properties',
      'additionalProperties',
      'enum',
      'maxLength',
      'minimum',
    ];
    if (
      Object.keys({ ...previous, ...candidate }).some(
        (key) =>
          !supported.includes(key) &&
          JSON.stringify(previous[key]) !== JSON.stringify(candidate[key]),
      )
    )
      results.push('review-required');
    return combine(results);
  }
  return 'review-required';
}

export function compareSnapshots(previous: any, candidate: any): Verdict {
  const results: string[] = [];
  function expand(
    value: any,
    snapshot: any,
    seen = new Set<string>(),
    context = snapshot.openapi,
  ): any {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map((item) => expand(item, snapshot, seen, context));
    if (value.$ref) {
      const ref = value.$ref as string;
      if (seen.has(ref)) return { 'x-review-recursive-ref': ref };
      const [file, fragment] = ref.split('#');
      let target = file ? snapshot.schemas[file.split('/').pop()!] : context;
      if (!target) throw new Error(`Missing snapshot reference: ${ref}`);
      for (const key of (fragment ?? '').split('/').filter(Boolean))
        target = target[key.replace(/~1/g, '/').replace(/~0/g, '~')];
      if (!target) throw new Error(`Invalid snapshot reference: ${ref}`);
      return expand(
        target,
        snapshot,
        new Set([...seen, ref]),
        file ? snapshot.schemas[file.split('/').pop()!] : context,
      );
    }
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, expand(item, snapshot, seen, context)]),
    );
  }
  for (const [path, methods] of Object.entries(previous.openapi.paths) as [string, any][]) {
    for (const [method, op] of Object.entries(methods) as [string, any][]) {
      const next = candidate.openapi.paths[path]?.[method];
      if (!next) {
        results.push('breaking');
        continue;
      }
      const request = op.requestBody?.content?.['application/json']?.schema;
      const nextRequest = next.requestBody?.content?.['application/json']?.schema;
      if (request && nextRequest)
        results.push(
          compareSchemas(expand(request, previous), expand(nextRequest, candidate), 'request'),
        );
      else if (JSON.stringify(request) !== JSON.stringify(nextRequest))
        results.push('review-required');
      for (const [status, response] of Object.entries(op.responses) as [string, any][]) {
        if (!next.responses[status]) {
          results.push('breaking');
          continue;
        }
        const before = response.content?.['application/json']?.schema;
        const after = next.responses[status].content?.['application/json']?.schema;
        if (before && after)
          results.push(
            compareSchemas(expand(before, previous), expand(after, candidate), 'response'),
          );
        else if (JSON.stringify(before) !== JSON.stringify(after)) results.push('review-required');
      }
      for (const key of ['parameters', 'security', 'description'])
        if (JSON.stringify(op[key]) !== JSON.stringify(next[key])) results.push('review-required');
    }
  }
  if (JSON.stringify(previous.behavior) !== JSON.stringify(candidate.behavior))
    results.push('review-required');
  return combine(results);
}
export function currentSnapshot(root = process.cwd()) {
  const schemas = Object.fromEntries(
    ['auth', 'errors', 'models', 'chats', 'runs', 'events'].map((name) => [
      `${name}.schema.json`,
      readJson(resolve(root, `contracts/schemas/${name}.schema.json`)),
    ]),
  );
  return {
    openapi: readYaml(resolve(root, 'contracts/openapi.yaml')),
    schemas,
    behavior: {
      policy_sha256: createHash('sha256')
        .update(readFileSync(resolve(root, 'docs/APIS.md')))
        .digest('hex'),
    },
  };
}
export function checkCompatibility(baseline: any, root = process.cwd()) {
  if (!baseline.previous) {
    if (!baseline.initial_adoption)
      throw new Error('Explicit previous baseline or initial adoption is required');
    return 'initial-adoption';
  }
  if (!baseline.previous.digest || !baseline.previous.path)
    throw new Error('Previous baseline must be immutable and referenced');
  const path = resolve(root, 'contracts', baseline.previous.path);
  if (!path.startsWith(resolve(root, 'contracts') + '/'))
    throw new Error('Previous baseline path escapes contracts');
  const bytes = readFileSync(path);
  if (createHash('sha256').update(bytes).digest('hex') !== baseline.previous.digest)
    throw new Error('Previous baseline digest does not match');
  const previous = JSON.parse(bytes.toString());
  const candidate = currentSnapshot(root);
  const verdict = compareSnapshots(previous, candidate);
  if (verdict !== 'compatible')
    throw new Error(
      `Compatibility ${verdict}: review and behavioral scenario evidence are required`,
    );
  return verdict;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(checkCompatibility(readJson(resolve('contracts/baseline.json'))));
