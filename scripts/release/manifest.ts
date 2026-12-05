import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
const hash = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');
function inventory(directory: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(directory, { withFileTypes: true })
      .flatMap((entry) => {
        const path = join(directory, entry.name);
        return entry.isDirectory()
          ? Object.entries(inventory(path))
          : [[relative('build', path), hash(readFileSync(path))]];
      })
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
const files = inventory('build');
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const baseline = JSON.parse(readFileSync('contracts/baseline.json', 'utf8'));
const manifest = {
  label: 'local mock-backed demo source; production static artifact, no connected BFF',
  version: pkg.version,
  artifact_sha256: hash(JSON.stringify(files)),
  lockfile_sha256: hash(readFileSync('package-lock.json')),
  node: process.version,
  package_manager: pkg.packageManager,
  contract: baseline.version,
  source_commit: 'uncommitted working tree; no implementation commit issued',
  files,
};
writeFileSync(
  'specs/001-initialize-frontend/validation/build-artifact.json',
  JSON.stringify(manifest, null, 2) + '\n',
);
console.log(`Artifact SHA256: ${manifest.artifact_sha256}`);
