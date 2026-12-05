<script lang="ts">
  import { history, loadHistory, searchHistory } from './chat-list-store';
  import { conversation } from '../chat/conversation-store';
  import ChatHistoryItem from './ChatHistoryItem.svelte';
  import Icon from '../../components/ui/Icon.svelte';
  export let select: (id: string) => void;
</script>

<div class="history-search">
  <Icon name="search" size={17} /><input
    aria-label="Search conversations"
    placeholder="Search conversations"
    maxlength="100"
    value={$history.query}
    oninput={(event) => searchHistory(event.currentTarget.value)}
  /><kbd>⌕</kbd>
</div>
<div class="history-heading">
  <span>
    {$history.query ? 'SEARCH RESULTS' : 'RECENT CONVERSATIONS'}
  </span>{#if $history.loading}<span class="tiny-spinner" aria-label="Loading conversations"
    ></span>{/if}
</div>
<nav class="history-list" aria-label="Conversation history">
  {#each $history.items as chat (chat.id)}<ChatHistoryItem
      {chat}
      active={$conversation?.chat?.id === chat.id}
      {select}
    />{/each}
  {#if $history.loaded && !$history.items.length && !$history.loading}<p class="sidebar-empty">
      {$history.query
        ? 'No conversations found. Try another title.'
        : 'Your conversations will appear here.'}
    </p>{/if}
  {#if $history.error}<div class="sidebar-error" role="status">
      <p>{$history.error}</p>
      <button
        class="text-button"
        onclick={() => void loadHistory($history.query, !!$history.items.length)}
      >
        Retry
      </button>
    </div>{/if}
  {#if $history.cursor}<button
      class="load-more"
      disabled={$history.loadingMore}
      onclick={() => void loadHistory($history.query, true)}
    >
      {$history.loadingMore ? 'Loading…' : 'Load more conversations'}
    </button>{/if}
</nav>
