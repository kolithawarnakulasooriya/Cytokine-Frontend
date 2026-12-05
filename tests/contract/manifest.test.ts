import { describe, expect, it } from 'vitest';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkContracts } from '../../scripts/contracts/check';

describe('executable contract inventory', () => {
  it('covers all operations and event variants with expected positive and negative verdicts', () => {
    const result = checkContracts();
    expect(result.operations).toBe(14);
    expect(result.events).toBe(6);
    expect(result.cases).toBeGreaterThan(60);
  });
  it('fails missing, duplicate, and wrong-verdict examples', () => {
    const root = mkdtempSync(join(tmpdir(), 'cytokine-contract-'));
    try {
      cpSync('contracts', join(root, 'contracts'), { recursive: true });
      const path = join(root, 'contracts/examples/manifest.json');
      const manifest = JSON.parse(readFileSync(path, 'utf8'));
      manifest.cases.pop();
      writeFileSync(path, JSON.stringify(manifest));
      expect(() => checkContracts(root)).toThrow(/coverage/i);
      manifest.cases.push(manifest.cases[0]);
      writeFileSync(path, JSON.stringify(manifest));
      expect(() => checkContracts(root)).toThrow(/duplicate/i);
      const original = JSON.parse(readFileSync('contracts/examples/manifest.json', 'utf8'));
      original.cases[0].expected = 'invalid';
      writeFileSync(path, JSON.stringify(original));
      expect(() => checkContracts(root)).toThrow(/verdict/i);
      original.cases[0].expected = 'valid';
      original.cases[0].schema_ref = 'missing.schema.json#/$defs/Missing';
      writeFileSync(path, JSON.stringify(original));
      expect(() => checkContracts(root)).toThrow(/schema/i);
      original.cases[0].schema_ref = 'auth.schema.json#/$defs/CsrfResponse';
      original.cases[0].payload_file = 'examples/absent.json';
      writeFileSync(path, JSON.stringify(original));
      expect(() => checkContracts(root)).toThrow(/ENOENT/i);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
