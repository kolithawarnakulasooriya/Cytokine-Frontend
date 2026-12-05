import { expect, it } from 'vitest';
import { generatedFiles, checkGenerated } from '../../scripts/contracts/generate';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

it('generates deterministic, current types and standalone validators', async () => {
  expect(await generatedFiles()).toEqual(await generatedFiles());
  await expect(checkGenerated()).resolves.toBeUndefined();
});
it('rejects missing and stale generated consumers', async () => {
  const root = mkdtempSync(join(tmpdir(), 'cytokine-generation-'));
  try {
    cpSync('contracts', join(root, 'contracts'), { recursive: true });
    await expect(checkGenerated(root)).rejects.toThrow('Missing generated');
    cpSync('src/lib/api/generated', join(root, 'src/lib/api/generated'), { recursive: true });
    writeFileSync(join(root, 'src/lib/api/generated/contracts.ts'), 'stale');
    await expect(checkGenerated(root)).rejects.toThrow('Stale generated');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
