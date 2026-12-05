<script lang="ts">
  import { goto } from '$app/navigation';
  import { session, restore } from '#lib/features/auth/session-store.ts';
  import AppShell from '#lib/components/layout/AppShell.svelte';
  import AsyncState from '#lib/components/ui/AsyncState.svelte';
  let { children } = $props();
  $effect(() => {
    if ($session.status === 'anonymous')
      void goto(`/auth?returnTo=${encodeURIComponent(location.pathname)}`, { replace: true });
  });
</script>

{#if $session.status === 'authenticated'}<AppShell
    {children}
  />{:else if $session.status === 'error'}<AsyncState
    title="Connection unavailable"
    description={$session.error}
    retry={() => void restore()}
  />{:else}<AsyncState title="Opening your workspace…" />{/if}
