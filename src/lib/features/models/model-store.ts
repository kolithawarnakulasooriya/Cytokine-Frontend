import { writable, get } from 'svelte/store';
import { listModels } from '../../api/models';
import { updateModel } from '../../api/chats';
import { accountEpoch } from '../../api/client';
import { ApiError, errorMessage } from '../../api/errors';
import type { ModelCatalog } from '../../api/types';
import { conversation, publish } from '../chat/conversation-store';
import { registerPrivateCleanup } from '../auth/session-store';
export const models = writable<{ data: ModelCatalog | null; loading: boolean; error: string }>({
  data: null,
  loading: false,
  error: '',
});
let generation = 0;
registerPrivateCleanup(() => {
  generation++;
  models.set({ data: null, loading: false, error: '' });
});
export async function loadModels() {
  const request = ++generation;
  models.update((value) => ({ ...value, loading: true, error: '' }));
  try {
    const data = await listModels();
    if (request === generation) models.set({ data, loading: false, error: '' });
  } catch (error) {
    if (request === generation)
      models.set({ data: null, loading: false, error: errorMessage(error) });
  }
}
export function selectedModelId() {
  const view = get(conversation),
    catalog = get(models).data;
  return view?.chat?.model_id ?? view?.modelId ?? catalog?.default_model_id ?? null;
}
export function canUseModel(id: string | null) {
  return !!get(models).data?.items.some(
    (item) => item.id === id && item.available && item.capabilities.chat,
  );
}
export async function chooseModel(id: string) {
  const view = get(conversation);
  if (
    !view ||
    !canUseModel(id) ||
    view.pending ||
    view.modelPending ||
    view.needsRefresh ||
    view.chat?.active_run_id
  )
    return;
  if (!view.chat) {
    publish(view.key, { modelId: id, error: '' });
    return;
  }
  const epoch = accountEpoch();
  publish(view.key, { modelPending: true, error: '' });
  try {
    const chat = await updateModel(view.chat.id, id, view.chat.version);
    if (epoch === accountEpoch()) publish(view.key, { chat, modelPending: false });
  } catch (error) {
    if (epoch === accountEpoch())
      publish(view.key, {
        modelPending: false,
        error: errorMessage(error),
        needsRefresh: error instanceof ApiError && error.status === 409,
      });
  }
}
