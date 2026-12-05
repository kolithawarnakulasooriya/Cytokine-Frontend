import { expect, it } from 'vitest';
import {
  validateChat,
  validateModelCatalog,
  validateSessionView,
} from '../../src/lib/api/generated/validators.js';
const required = [
  'CYTOKINE_LIVE_ORIGIN',
  'CYTOKINE_LIVE_USERNAME',
  'CYTOKINE_LIVE_PASSWORD',
  'CYTOKINE_LIVE_SECOND_USERNAME',
  'CYTOKINE_LIVE_SECOND_PASSWORD',
];
it('verifies two-user live cookie/CSRF, model and resource boundaries with provisioned test accounts', async () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Live acceptance BLOCKED: configure ${missing.join(', ')}.`);
  if (process.env.CYTOKINE_LIVE_ALLOW_TEST_WRITES !== 'yes')
    throw new Error(
      'Live acceptance BLOCKED: an authorized operator must explicitly enable throwaway-account test writes.',
    );
  const origin = new URL(process.env.CYTOKINE_LIVE_ORIGIN!);
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/')
    throw new Error('Live tests require an HTTPS origin.');
  function client() {
    const cookies = new Map<string, string>();
    let csrf = '';
    async function request(
      path: string,
      options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
    ) {
      const response = await fetch(`${origin.origin}/api/v1${path}`, {
        method: options.method ?? 'GET',
        headers: {
          Origin: origin.origin,
          Cookie: [...cookies].map(([name, value]) => `${name}=${value}`).join('; '),
          ...(options.body !== undefined
            ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }
            : {}),
          ...options.headers,
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      });
      for (const cookie of response.headers.getSetCookie()) {
        const first = cookie.split(';')[0];
        const at = first.indexOf('=');
        cookies.set(first.slice(0, at), first.slice(at + 1));
      }
      return response;
    }
    return {
      request,
      async login(username: string, password: string) {
        const bootstrap = await request('/auth/csrf');
        if (!bootstrap.ok) throw new Error('CSRF bootstrap failed');
        csrf = (await bootstrap.json()).csrf_token;
        const response = await request('/auth/login', {
          method: 'POST',
          body: { username, password },
        });
        expect(response.status).toBe(200);
        expect(
          response.headers
            .getSetCookie()
            .some(
              (cookie) =>
                /HttpOnly/i.test(cookie) &&
                /Secure/i.test(cookie) &&
                /SameSite=Lax/i.test(cookie) &&
                /Path=\//.test(cookie) &&
                !/Domain=/i.test(cookie),
            ),
        ).toBe(true);
        const view = await response.json();
        expect(validateSessionView(view)).toBe(true);
        csrf = view.csrf_token;
      },
    };
  }
  const first = client(),
    second = client();
  try {
    await first.login(process.env.CYTOKINE_LIVE_USERNAME!, process.env.CYTOKINE_LIVE_PASSWORD!);
    await second.login(
      process.env.CYTOKINE_LIVE_SECOND_USERNAME!,
      process.env.CYTOKINE_LIVE_SECOND_PASSWORD!,
    );
    const catalog = await (await first.request('/models')).json();
    expect(validateModelCatalog(catalog)).toBe(true);
    const model = catalog.items.find((item: any) => item.available && item.capabilities.chat);
    if (!model) throw new Error('Live acceptance BLOCKED: no authorized chat model.');
    const forged = await first.request('/chats', {
      method: 'POST',
      body: { model_id: model.id },
      headers: { 'X-CSRF-Token': 'invalid', 'Idempotency-Key': crypto.randomUUID() },
    });
    expect(forged.status).toBe(403);
    const created = await first.request('/chats', {
      method: 'POST',
      body: { model_id: model.id },
      headers: { 'Idempotency-Key': crypto.randomUUID() },
    });
    expect(created.status).toBe(201);
    const chat = await created.json();
    expect(validateChat(chat)).toBe(true);
    for (const path of [
      `/chats/${encodeURIComponent(chat.id)}`,
      `/chats/${encodeURIComponent(chat.id)}/messages`,
    ])
      expect((await second.request(path)).status).toBe(404);
    const forbidden = await first.request(`/chats/${encodeURIComponent(chat.id)}`, {
      method: 'PATCH',
      body: {
        model_id: `unauthorized-test-${crypto.randomUUID()}`,
        expected_version: chat.version,
      },
    });
    expect(forbidden.status).toBe(403);
    const key = crypto.randomUUID();
    const body = {
      client_message_id: crypto.randomUUID(),
      content: 'Cytokine authorized boundary verification probe.',
      model_id: model.id,
      expected_version: chat.version,
    };
    const submit = () =>
      first.request(`/chats/${encodeURIComponent(chat.id)}/messages`, {
        method: 'POST',
        body,
        headers: { 'Idempotency-Key': key },
      });
    const accepted = await submit();
    expect(accepted.status).toBe(202);
    const result = await accepted.json();
    const replay = await (await submit()).json();
    expect(
      replay.run.id === result.run.id && replay.user_message.id === result.user_message.id,
    ).toBe(true);
    for (const path of [
      `/runs/${encodeURIComponent(result.run.id)}`,
      `/runs/${encodeURIComponent(result.run.id)}/events?after=0`,
    ])
      expect((await second.request(path)).status).toBe(404);
    expect(
      (
        await first.request(`/runs/${encodeURIComponent(result.run.id)}/cancel`, {
          method: 'POST',
          body: {},
        })
      ).status,
    ).toBe(202);
  } finally {
    await Promise.allSettled([
      first.request('/auth/logout', { method: 'POST', body: {} }),
      second.request('/auth/logout', { method: 'POST', body: {} }),
    ]);
  }
});
