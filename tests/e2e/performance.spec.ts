import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cpus, platform, arch, totalmem } from 'node:os';
import { signIn } from './support';
test('records warm-shell readiness and pending/delta rendering separately from generation', async ({
  page,
  browser,
}) => {
  await signIn(page);
  const started = Date.now();
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'What would you like to explore?' }),
  ).toBeVisible();
  const ready = Date.now() - started;
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Help me explore cell signaling');
  await page.evaluate(() => {
    const state = ((window as any).__timing = {
      pending: 0,
      delta: 0,
      arrival: 0,
      start: performance.now(),
    });
    const original = window.fetch;
    window.fetch = async (...args) => {
      const response = await original(...args);
      if (String(args[0]).includes('/events?') && response.body) {
        const decoder = new TextDecoder();
        const stream = response.body.pipeThrough(
          new TransformStream({
            transform(chunk, controller) {
              if (
                !state.arrival &&
                decoder.decode(chunk, { stream: true }).includes('message.delta')
              )
                state.arrival = performance.now();
              controller.enqueue(chunk);
            },
          }),
        );
        return new Response(stream, { status: response.status, headers: response.headers });
      }
      return response;
    };
    const observer = new MutationObserver(() => {
      if (
        !state.pending &&
        document.querySelector('.composer-model')?.textContent?.includes('Sending')
      )
        requestAnimationFrame(() => {
          if (!state.pending) state.pending = performance.now() - state.start;
        });
      if (
        state.arrival &&
        !state.delta &&
        document.querySelector('.assistant-message .markdown')?.textContent
      ) {
        requestAnimationFrame(() => (state.delta = performance.now() - state.arrival));
        observer.disconnect();
      }
    });
    observer.observe(document.getElementById('main-content')!, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    document.querySelector<HTMLFormElement>('form.composer')!.requestSubmit();
  });
  await page.waitForFunction(() => (window as any).__timing.delta > 0);
  const timing = await page.evaluate(() => (window as any).__timing);
  const record = {
    conditions:
      'Warm local Vite development server; loopback HTTP mock; one Chromium tab; 38+ seeded conversations; first animation frame after DOM feedback; model delay excluded',
    shell_ready_ms: ready,
    pending_render_ms: timing.pending,
    delta_render_ms: timing.delta,
    browser: browser.version(),
    machine: {
      platform: platform(),
      arch: arch(),
      cpu: cpus()[0].model,
      memory_gib: Math.round(totalmem() / 2 ** 30),
    },
  };
  mkdirSync('specs/001-initialize-frontend/validation', { recursive: true });
  writeFileSync(
    'specs/001-initialize-frontend/validation/performance.json',
    JSON.stringify(record, null, 2) + '\n',
  );
  expect(ready).toBeLessThan(2000);
  expect(timing.pending).toBeGreaterThan(0);
  expect(timing.pending).toBeLessThan(100);
  expect(timing.delta).toBeLessThan(100);
});
