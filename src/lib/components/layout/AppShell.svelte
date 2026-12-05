<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { goto } from '$app/navigation';
  import Brand from '../ui/Brand.svelte';
  import Icon from '../ui/Icon.svelte';
  import SidebarDrawer from './SidebarDrawer.svelte';
  import UserMenu from './UserMenu.svelte';
  import ChatHistory from '../../features/chats/ChatHistory.svelte';
  import { loadHistory } from '../../features/chats/chat-list-store';
  import { loadModels } from '../../features/models/model-store';
  import { newConversation } from '../../features/chat/conversation-store';
  import { detachRun } from '../../features/chat/run-controller';
  import { toggleTheme } from '../../features/theme/theme-store';
  export let children: Snippet;
  let drawer = false;
  const demo = __DEMO__;
  onMount(() => {
    void loadHistory();
    void loadModels();
  });
  async function select(id: string) {
    drawer = false;
    await goto(`/c/${encodeURIComponent(id)}`);
    document.getElementById('main-content')?.focus();
  }
  function newChat() {
    detachRun();
    newConversation();
    drawer = false;
    void goto('/');
  }
</script>

{#snippet sidebar()}
  <div class="sidebar-inner">
    <div class="sidebar-brand">
      <Brand /><button
        class="icon-button close-navigation"
        aria-label="Close navigation"
        onclick={() => (drawer = false)}
      >
        <Icon name="close" />
      </button>
    </div>
    <button class="new-chat" onclick={newChat}>
      <Icon name="plus" size={18} /><span>New chat</span><kbd aria-hidden="true">＋</kbd>
    </button><ChatHistory {select} />
    <div class="sidebar-bottom">
      {#if demo}<div class="demo-note">
          <span class="demo-dot"></span><span>Demo workspace</span><span class="demo-tag">
            LOCAL
          </span>
        </div>{/if}<UserMenu />
    </div>
  </div>
{/snippet}
<div class="app-shell">
  <aside class="desktop-sidebar">{@render sidebar()}</aside>
  {#if drawer}<SidebarDrawer dismiss={() => (drawer = false)}>
      {@render sidebar()}
    </SidebarDrawer>{/if}
  <div class="workspace">
    <header class="workspace-toolbar">
      <div class="toolbar-start">
        <button
          class="icon-button open-navigation"
          aria-label="Open navigation"
          onclick={() => (drawer = true)}
        >
          <Icon name="menu" />
        </button><span class="workspace-crumb">
          Workspace <span>/</span> <strong>Conversations</strong>
        </span>
      </div>
      <div class="toolbar-end">
        {#if demo}<span class="demo-badge">Demo</span>{/if}<button
          class="icon-button"
          aria-label="Switch color theme"
          onclick={toggleTheme}
        >
          <Icon name="sun" size={19} />
        </button>
      </div>
    </header>
    <main id="main-content" tabindex="-1" class="workspace-content">{@render children()}</main>
  </div>
</div>
