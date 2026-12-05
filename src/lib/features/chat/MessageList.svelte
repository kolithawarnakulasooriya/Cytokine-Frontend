<script lang="ts">
  import { onMount, onDestroy, tick } from 'svelte';
  import { conversation, loadOlder } from './conversation-store';
  import { models } from '../models/model-store';
  import { followConversation } from './scroll-controller';
  import Brand from '../../components/ui/Brand.svelte';
  import Icon from '../../components/ui/Icon.svelte';
  import MessageContent from './MessageContent.svelte';
  let container: HTMLDivElement;
  let following = true;
  let scroll: ReturnType<typeof followConversation> | undefined;
  onMount(() => {
    scroll = followConversation(container, (value) => (following = value));
  });
  onDestroy(() => scroll?.destroy());
  async function older() {
    const height = container.scrollHeight;
    const top = container.scrollTop;
    await loadOlder();
    await tick();
    container.scrollTop = top + container.scrollHeight - height;
  }
</script>

<div class="transcript-wrap">
  <div bind:this={container} class="conversation-scroll">
    <div class="transcript">
      {#if $conversation?.cursor}<button
          class="load-older"
          disabled={$conversation.olderPending}
          onclick={() => void older()}
        >
          {$conversation.olderPending ? 'Loading…' : 'Load older messages'}
        </button>{/if}
      {#each $conversation?.messages ?? [] as message (message.id)}<article
          class="message {message.role}"
        >
          {#if message.role === 'user'}<div class="user-message">
              <span class="sr-only">You: </span>
              <p>{message.content}</p>
            </div>{:else}<div class="assistant-avatar"><Brand compact /></div>
            <div class="assistant-message">
              <div class="message-byline">
                <strong>Cytokine</strong><span>
                  {$models.data?.items.find((item) => item.id === message.model_id)?.name ??
                    message.model_id}
                </span>
              </div>
              {#if message.content}<MessageContent
                  content={message.content}
                />{:else if message.status === 'pending' || message.status === 'streaming'}<div
                  class="thinking"
                  role="status"
                >
                  <span></span><span></span><span></span><span class="sr-only">
                    Preparing response
                  </span>
                </div>{/if}{#if message.status === 'cancelled'}<p
                  class="response-status"
                  role="status"
                >
                  Response stopped
                </p>{:else if message.status === 'failed'}<p
                  class="response-status failed"
                  role="status"
                >
                  Response interrupted. Partial content is preserved.
                </p>{/if}
            </div>{/if}
        </article>{/each}
      <div class="transcript-end" aria-hidden="true"></div>
    </div>
  </div>
  {#if !following}<button class="jump-latest" onclick={() => scroll?.latest()}>
      <Icon name="arrow" size={16} />Jump to latest
    </button>{/if}
</div>
