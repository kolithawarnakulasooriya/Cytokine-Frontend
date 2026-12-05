import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import standaloneCode from 'ajv/dist/standalone/index.js';
import { typesFor } from '@cytokine/contract-types';
import { readJson, registry } from './schema-registry';
import { checkContracts } from './check';

export async function generatedFiles(root = process.cwd()): Promise<Record<string, string>> {
  checkContracts(root);
  const baseline = readJson(resolve(root, 'contracts/baseline.json'));
  const { ajv, schemas } = registry(root);
  const digest = createHash('sha256')
    .update(JSON.stringify(schemas))
    .update(readFileSync(resolve(root, 'contracts/openapi.yaml')))
    .digest('hex');
  const header = `// Generated; do not edit. Baseline ${baseline.version}; SHA256 ${digest}\n`;
  const mapping: Record<string, string> = {};
  for (const schema of schemas)
    for (const key of Object.keys(schema.$defs))
      mapping[`validate${key}`] = `${schema.$id}#/$defs/${key}`;
  let runtime = standaloneCode(ajv, mapping);
  const imports: string[] = [];
  runtime = runtime.replace(/require\("([^"\n]+)"\)/g, (_match, module: string) => {
    const name = `module${imports.length}`;
    imports.push(
      `import * as ${name} from '${module}.js';\nconst required${name} = ${name}.default && typeof ${name}.default === 'object' ? ${name}.default : ${name};`,
    );
    return `required${name}`;
  });
  const declarations = Object.keys(mapping)
    .map((name) => `export declare function ${name}(data: unknown): boolean;`)
    .join('\n');
  const types = await typesFor(pathToFileURL(resolve(root, 'contracts/openapi.yaml')));
  return {
    'src/lib/api/generated/contracts.ts': header + types,
    'src/lib/api/generated/validators.js': header + imports.join('\n') + '\n' + runtime + '\n',
    'src/lib/api/generated/validators.d.ts': header + declarations + '\n',
  };
}

export async function checkGenerated(root = process.cwd()) {
  const files = await generatedFiles(root);
  for (const [path, expected] of Object.entries(files)) {
    let actual: string;
    try {
      actual = readFileSync(resolve(root, path), 'utf8');
    } catch {
      throw new Error(`Missing generated output: ${path}`);
    }
    if (actual !== expected) throw new Error(`Stale generated output: ${path}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--check')) {
    await checkGenerated();
    console.log('Generated definitions are current');
  } else
    for (const [path, value] of Object.entries(await generatedFiles())) {
      mkdirSync(dirname(resolve(path)), { recursive: true });
      writeFileSync(resolve(path), value);
    }
}
