// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { safeMarkdown, markdownTokens } from './markdown';
it('disallows raw HTML, executable URLs, remote embeds and active markup', () => {
  const output = safeMarkdown(
    '<script>alert(1)</script>\n\n<img src="https://foreign.invalid/pixel" onerror="alert(1)">\n\n[bad](javascript:alert%281%29)\n\n![remote](https://foreign.invalid/track)\n\n[good](https://example.org)',
  );
  expect(output).not.toMatch(/<script|<img|javascript:|onerror=|foreign.invalid/);
  expect(output).toContain('href="https://example.org"');
  expect(markdownTokens('```html\n<script>alert(1)</script>\n```')[0].type).toBe('code');
});
