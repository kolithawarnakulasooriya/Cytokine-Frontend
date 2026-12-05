<script lang="ts">
  import Icon from '../../components/ui/Icon.svelte';
  import { conversation, setDraft } from './conversation-store';
  import { models } from '../models/model-store';
  import { validDraft } from './submission-controller';
  import { isTerminal } from './turn-state';
  export let submit: () => void;
  export let stop: () => void;
  $: modelId =
    $conversation?.chat?.model_id ?? $conversation?.modelId ?? $models.data?.default_model_id;
  $: available = $models.data?.items.some(
    (model) => model.id === modelId && model.available && model.capabilities.chat,
  );
  $: active = !!($conversation?.run && !isTerminal($conversation.run.status));
  $: count = [...($conversation?.draft ?? '')].length;
  $: disabled =
    !$conversation ||
    !validDraft($conversation.draft) ||
    !available ||
    $conversation.pending ||
    $conversation.modelPending ||
    $conversation.needsRefresh ||
    $conversation.uncertain ||
    active;
  function keys(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!disabled) submit();
    }
  }
</script>

<div class="composer-area">
  <form
    class="composer"
    onsubmit={(event) => {
      event.preventDefault();
      if (!disabled) submit();
    }}
  >
    <textarea
      aria-label="Message"
      aria-describedby="composer-hint"
      placeholder={available
        ? 'Ask a question or explore an idea…'
        : 'Choose an available model to begin…'}
      value={$conversation?.draft ?? ''}
      oninput={(event) => setDraft(event.currentTarget.value)}
      onkeydown={keys}
      rows="2"
      disabled={$conversation?.pending}></textarea>
    <div class="composer-actions">
      <span class="composer-model">
        <Icon name="spark" size={14} /><span>
          {active
            ? $conversation?.run?.status === 'cancelling'
              ? 'Stopping…'
              : 'Generating response…'
            : $conversation?.pending
              ? 'Sending…'
              : 'A little curiosity goes a long way'}
        </span>
      </span>{#if active}<button
          type="button"
          class="send-button stop-button"
          aria-label="Stop response"
          disabled={$conversation?.run?.status === 'cancelling'}
          onclick={stop}
        >
          <Icon name="stop" size={17} />
        </button>{:else}<button
          type="submit"
          class="send-button"
          aria-label="Send message"
          {disabled}
        >
          <Icon name="send" size={20} />
        </button>{/if}
    </div>
  </form>
  <div class="composer-footer">
    <span id="composer-hint">
      {count > 32000
        ? `${count.toLocaleString()} / 32,000 characters — shorten your message.`
        : 'Cytokine can make mistakes. Verify important information.'}
    </span><span class="keyboard-hint">↵ Send <span>·</span> ⇧↵ New line</span>
  </div>
</div>
