<script lang="ts">
  import { page } from '$app/state';
  import ChatPage from '#lib/features/chat/ChatPage.svelte';
</script>

<ChatPage chatId={page.params.id} />
