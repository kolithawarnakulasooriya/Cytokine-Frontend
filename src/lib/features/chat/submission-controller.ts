import { get } from 'svelte/store';
import { createChat, submitTurn } from '../../api/chats';
import { accountEpoch } from '../../api/client';
import { ApiError, errorMessage } from '../../api/errors';
import type { SubmitTurnRequest } from '../../api/types';
import { registerPrivateCleanup } from '../auth/session-store';
import { canUseModel, selectedModelId } from '../models/model-store';
import { loadHistory } from '../chats/chat-list-store';
import { conversation, publish, viewByKey } from './conversation-store';
type Action = {
  createKey: string;
  turnKey: string;
  modelId: string;
  content: string;
  messageId: string;
  body?: SubmitTurnRequest;
};
const actions = new Map<string, Action>();
registerPrivateCleanup(() => actions.clear());
export const validDraft = (content: string) => !!content.trim() && [...content].length <= 32_000;
export async function sendMessage(
  navigate: (id: string, key: string) => Promise<void>,
  retry = false,
) {
  const view = get(conversation),
    modelId = selectedModelId();
  if (
    !view ||
    view.pending ||
    view.modelPending ||
    view.needsRefresh ||
    view.chat?.active_run_id ||
    (!retry && view.uncertain)
  )
    return;
  if (!retry && (!validDraft(view.draft) || !canUseModel(modelId))) return;
  let action = actions.get(view.key);
  if (!retry || !action) {
    action = {
      createKey: crypto.randomUUID(),
      turnKey: crypto.randomUUID(),
      messageId: crypto.randomUUID(),
      content: view.draft,
      modelId: modelId!,
    };
    actions.set(view.key, action);
  }
  const epoch = accountEpoch();
  publish(view.key, { pending: true, uncertain: false, error: '' });
  try {
    let chat = viewByKey(view.key)?.chat;
    if (!chat) {
      chat = await createChat(action.modelId, action.createKey);
      if (epoch !== accountEpoch()) return;
      publish(view.key, { chat });
      if (get(conversation)?.key === view.key) await navigate(chat.id, view.key);
    }
    if (epoch !== accountEpoch()) return;
    action.body ??= {
      client_message_id: action.messageId,
      content: action.content,
      model_id: action.modelId,
      expected_version: chat.version,
    };
    const accepted = await submitTurn(chat.id, action.body, action.turnKey);
    if (epoch !== accountEpoch()) return;
    const current = viewByKey(view.key);
    if (!current) return;
    const incoming = [accepted.user_message, accepted.assistant_message].map((row) => {
      const stored = current.messages.find((message) => message.id === row.id);
      return stored && (stored.last_event_seq ?? 0) > (row.last_event_seq ?? 0) ? stored : row;
    });
    const historical = !!current.chat && current.chat.version > accepted.chat.version;
    const merged = [
      ...new Map([...current.messages, ...incoming].map((row) => [row.id, row])).values(),
    ].sort((a, b) => a.sequence - b.sequence);
    publish(view.key, {
      chat: historical ? current.chat : accepted.chat,
      messages: merged,
      run: historical
        ? current.run
        : current.run?.id === accepted.run.id &&
            current.run.last_event_seq > accepted.run.last_event_seq
          ? current.run
          : accepted.run,
      draft: current.draft === action.content ? '' : current.draft,
      pending: false,
      uncertain: false,
      error: '',
    });
    actions.delete(view.key);
    void loadHistory();
  } catch (error) {
    if (epoch !== accountEpoch()) return;
    const uncertain = !(error instanceof ApiError) || error.status >= 500;
    publish(view.key, {
      pending: false,
      uncertain,
      needsRefresh: error instanceof ApiError && error.status === 409,
      error: uncertain
        ? 'The action could not be confirmed. Retry the same action to check it safely.'
        : errorMessage(error),
    });
    if (!uncertain) actions.delete(view.key);
  }
}
