<script lang="ts">
  import { conversation, refreshConversation, setDraft } from './conversation-store';
  import AsyncState from '../../components/ui/AsyncState.svelte';
  import Brand from '../../components/ui/Brand.svelte';
  import Icon from '../../components/ui/Icon.svelte';
  import MessageList from './MessageList.svelte';
  const prompts = [
    {
      icon: 'spark',
      title: 'Explore a concept',
      text: 'Explain cytokine signaling in simple terms',
    },
    { icon: 'chat', title: 'Think it through', text: 'Help me outline a research question' },
    { icon: 'plus', title: 'Connect the ideas', text: 'Compare innate and adaptive immunity' },
  ];
</script>

{#if !$conversation || $conversation.status === 'loading'}<AsyncState
    title="Loading conversation…"
  />
{:else if $conversation.status === 'unavailable'}<AsyncState
    title="Conversation unavailable"
    description="This conversation may have been removed or is not available to your account."
  />
{:else if $conversation.status === 'error'}<AsyncState
    title="Conversation could not be loaded"
    description={$conversation.error}
    retry={() => void refreshConversation($conversation!.key)}
  />
{:else if $conversation.messages.length}<MessageList />
{:else}<div class="empty-conversation">
    <div class="greeting-emblem"><Brand compact /></div>
    <span class="eyebrow">A NEW CONVERSATION, A NEW POSSIBILITY</span>
    <h1>What would you like<br class="mobile-break" /> to explore?</h1>
    <p>Bring your questions. Let’s make room for discovery.</p>
  </div>{/if}
