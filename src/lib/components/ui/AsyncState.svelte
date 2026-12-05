<script lang="ts">
  import Button from './Button.svelte';
  export let title = 'Loading…';
  export let description = '';
  export let retry: (() => void) | undefined = undefined;
</script>

<div class="async-state" role="status">
  <span class="state-orbit" aria-hidden="true">◌</span>
  <h2>{title}</h2>
  {#if description}<p>{description}</p>{/if}{#if retry}<Button variant="secondary" onclick={retry}>
      Retry
    </Button>{/if}
</div>
