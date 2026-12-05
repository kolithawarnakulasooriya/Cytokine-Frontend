import { expect, it } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { createStaticHost } from '../../scripts/serve-static';
it('serves deep links, keeps API and missing assets out of SPA fallback, and excludes mock code', async () => {
  if (!existsSync('build/200.html')) throw new Error('Run npm run build before test:host.');
  const host = await createStaticHost();
  try {
    for (const path of ['/', '/auth', '/c/saved-chat']) {
      const response = await fetch(host.origin + path);
      expect(response.status).toBe(200);
      expect(response.headers.get('cache-control')).toBe('no-cache');
      expect(await response.text()).toContain('sveltekit');
    }
    const api = await fetch(host.origin + '/api/v1/chats');
    expect(api.status).toBe(503);
    expect(api.headers.get('content-type')).toContain('application/json');
    expect((await fetch(host.origin + '/_app/missing.js')).status).toBe(404);
    expect((await fetch(host.origin + '/favicon.svg')).headers.get('x-content-type-options')).toBe(
      'nosniff',
    );
    function scan(path: string): string {
      return readdirSync(path, { withFileTypes: true })
        .map((item) =>
          item.isDirectory()
            ? scan(join(path, item.name))
            : readFileSync(join(path, item.name), 'utf8'),
        )
        .join('\n');
    }
    const output = scan('build');
    expect(output).not.toMatch(
      /CYTOKINE_MOCK_PASSWORD|CYTOKINE_BFF_ORIGIN|createMockServer|playwright-researcher|demo-analyst|seeded demo conversation/,
    );
  } finally {
    await host.close();
  }
});
