<script lang="ts">
  import type { Chat } from '../../api/types';
  import Icon from '../../components/ui/Icon.svelte';
  export let chat: Chat;
  export let active = false;
  export let select: (id: string) => void;
</script>

<button
  class:active
  class="history-item"
  aria-current={active ? 'page' : undefined}
  onclick={() => select(chat.id)}
  title={chat.title}
>
  <Icon name="chat" size={16} /><span>{chat.title}</span>{#if chat.active_run_id}<span
      class="activity-dot"
      aria-label="Response in progress"
    ></span>{/if}
</button>
