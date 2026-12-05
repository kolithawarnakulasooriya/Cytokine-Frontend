import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/models', () => ({ listModels: vi.fn() }));
vi.mock('../../api/chats', () => ({ updateModel: vi.fn() }));
import { listModels } from '../../api/models';
import { updateModel } from '../../api/chats';
import { models, loadModels, chooseModel, canUseModel, selectedModelId } from './model-store';
import { newConversation, conversation, publish } from '../chat/conversation-store';
import { clearIdentity } from '../auth/session-store';
const catalog = {
  items: [
    {
      id: 'exact/id',
      name: 'Exact',
      provider: 'Demo',
      available: true,
      context_window: null,
      capabilities: { chat: true, streaming: true },
    },
  ],
  default_model_id: 'exact/id',
};
beforeEach(() => {
  clearIdentity();
  vi.clearAllMocks();
  newConversation();
});
it('uses only an available catalog default and keeps an unavailable saved choice', async () => {
  vi.mocked(listModels).mockResolvedValue(catalog);
  await loadModels();
  expect(selectedModelId()).toBe('exact/id');
  expect(canUseModel('other')).toBe(false);
  await chooseModel('exact/id');
  expect(get(conversation)?.modelId).toBe('exact/id');
  expect(updateModel).not.toHaveBeenCalled();
  publish(get(conversation)!.key, {
    chat: { id: 'c', model_id: 'removed', active_run_id: null, version: 1 } as any,
  });
  expect(selectedModelId()).toBe('removed');
  expect(canUseModel(selectedModelId())).toBe(false);
});
it('persists the expected version and blocks active run edits', async () => {
  models.set({ data: catalog, loading: false, error: '' });
  const view = get(conversation)!;
  publish(view.key, { chat: { id: 'c', model_id: 'old', active_run_id: null, version: 2 } as any });
  vi.mocked(updateModel).mockResolvedValue({
    id: 'c',
    model_id: 'exact/id',
    active_run_id: null,
    version: 3,
  } as any);
  await chooseModel('exact/id');
  expect(updateModel).toHaveBeenCalledWith('c', 'exact/id', 2);
  expect(get(conversation)?.chat?.version).toBe(3);
  publish(view.key, { chat: { ...get(conversation)!.chat!, active_run_id: 'r' } });
  await chooseModel('exact/id');
  expect(updateModel).toHaveBeenCalledTimes(1);
});
it('handles catalog and update failures without changing the saved model', async () => {
  vi.mocked(listModels).mockRejectedValue(new TypeError('offline'));
  await loadModels();
  expect(get(models).error).toBeTruthy();
  models.set({ data: catalog, loading: false, error: '' });
  const view = get(conversation)!;
  publish(view.key, { chat: { id: 'c', model_id: 'old', active_run_id: null, version: 2 } as any });
  vi.mocked(updateModel).mockRejectedValue(new TypeError('offline'));
  await chooseModel('exact/id');
  expect(selectedModelId()).toBe('old');
  expect(get(conversation)?.modelPending).toBe(false);
});
it('rejects stale catalog replies and invalid or pending choices', async () => {
  models.set({ data: catalog, loading: false, error: '' });
  await chooseModel('forbidden');
  expect(updateModel).not.toHaveBeenCalled();
  publish(get(conversation)!.key, { pending: true });
  await chooseModel('exact/id');
  expect(updateModel).not.toHaveBeenCalled();
  let release: (value: any) => void = () => {};
  vi.mocked(listModels).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
  const pending = loadModels();
  clearIdentity();
  release(catalog);
  await pending;
  expect(get(models).data).toBeNull();
  expect(selectedModelId()).toBeNull();
  await chooseModel('exact/id');
});
