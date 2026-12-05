<script lang="ts">
  import { onDestroy } from 'svelte';
  import { get } from 'svelte/store';
  import { goto } from '$app/navigation';
  import { conversation, openConversation, refreshConversation } from './conversation-store';
  import { loadModels } from '../models/model-store';
  import { loadHistory } from '../chats/chat-list-store';
  import { sendMessage } from './submission-controller';
  import { detachRun, observeRun, stopResponse } from './run-controller';
  import { isTerminal } from './turn-state';
  import ModelSelector from '../models/ModelSelector.svelte';
  import ConversationView from './ConversationView.svelte';
  import MessageComposer from './MessageComposer.svelte';
  export let chatId: string | undefined = undefined;
  $: selectChat(chatId);
  function selectChat(id: string | undefined) {
    detachRun();
    void openConversation(id);
  }
  $: if ($conversation?.run && !isTerminal($conversation.run.status))
    observeRun($conversation.key, $conversation.run.id);
  onDestroy(detachRun);
  async function navigate(id: string, key: string) {
    if (get(conversation)?.key === key)
      await goto(`/c/${encodeURIComponent(id)}`, { replace: true, reset: false });
  }
  function submit(retry = false) {
    void sendMessage(navigate, retry);
  }
  async function refresh() {
    const view = get(conversation);
    if (view) {
      detachRun();
      await Promise.all([refreshConversation(view.key), loadModels(), loadHistory()]);
    }
  }
</script>

<div class="chat-page">
  <header class="chat-header">
    <ModelSelector />{#if $conversation?.chat}<span class="chat-title">
        {$conversation.chat.title}
      </span>{:else}<span class="chat-title">Your ideas start here</span>{/if}<span
      class="private-label"
    >
      <span></span>Private conversation
    </span>
  </header>
  <ConversationView />{#if $conversation?.status === 'ready'}<div class="chat-feedback">
      {#if $conversation.error}<div class="chat-error" role="alert">
          <span>{$conversation.error}</span>{#if $conversation.uncertain}<button
              class="text-button"
              onclick={() => submit(true)}
            >
              Retry same action
            </button>{:else if $conversation.needsRefresh}<button
              class="text-button"
              onclick={() => void refresh()}
            >
              Refresh conversation
            </button>{/if}
        </div>{/if}{#if $conversation.observation}<div class="observation-status" role="status">
          {$conversation.observation}{#if $conversation.observation.startsWith('Connection interrupted') && $conversation.run}<button
              class="text-button"
              onclick={() => observeRun($conversation!.key, $conversation!.run!.id)}
            >
              Resume response
            </button>{/if}
        </div>{/if}
    </div>
    <MessageComposer submit={() => submit()} stop={() => void stopResponse()} />{/if}
</div>
