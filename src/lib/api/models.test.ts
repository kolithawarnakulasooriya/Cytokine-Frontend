import { expect, it, vi } from 'vitest';
import { listModels } from './models';
const model = {
  id: 'opaque/id',
  name: 'Model',
  provider: 'Provider',
  available: true,
  context_window: null,
  capabilities: { chat: true, streaming: true },
};
it('preserves exact IDs, nullable defaults and context windows', async () => {
  const payload = { items: [model], default_model_id: 'opaque/id' };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(payload))));
  expect(await listModels()).toEqual(payload);
});
it.each([
  { items: [model], default_model_id: 'missing' },
  { items: [model, model], default_model_id: null },
  { items: [{ ...model, available: false }], default_model_id: 'opaque/id' },
])('rejects inconsistent catalog semantics', async (payload) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(payload))));
  await expect(listModels()).rejects.toThrow('catalog');
});
