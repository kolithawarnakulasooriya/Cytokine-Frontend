<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import type { Snippet } from 'svelte';
  let {
    variant = 'primary',
    children,
    type = 'button',
    ...props
  }: HTMLButtonAttributes & { variant?: 'primary' | 'secondary'; children?: Snippet } = $props();
</script>

<button {type} {...props} class={`${variant}-button ${props.class ?? ''}`}>
  {#if children}{@render children()}{/if}
</button>
