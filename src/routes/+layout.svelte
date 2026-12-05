<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { restore } from '#lib/features/auth/session-store.ts';
  import { watchSession } from '#lib/features/auth/session-lifecycle.ts';
  import { initializeTheme } from '#lib/features/theme/theme-store.ts';
  let { children } = $props();
  onMount(() => {
    const stopTheme = initializeTheme();
    const stopSession = watchSession();
    void restore();
    return () => {
      stopTheme();
      stopSession();
    };
  });
</script>

<svelte:head>
  <title>Cytokine — Research workspace</title><meta
    name="description"
    content="Your Cytokine conversation workspace."
  />
</svelte:head>
{@render children()}
