<script lang="ts">
  import { onMount } from 'svelte';
  export let dismiss: () => void;
  let panel: HTMLElement;
  onMount(() => {
    const previous = document.activeElement as HTMLElement;
    panel.querySelector<HTMLElement>('button,input,a')?.focus();
    return () => previous?.focus();
  });
  function keys(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      dismiss();
    }
    if (event.key === 'Tab') {
      const items = [
        ...panel.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input:not(:disabled),a[href]',
        ),
      ];
      const first = items[0],
        last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }
</script>

<div class="drawer-backdrop">
  <button class="drawer-shade" aria-label="Close navigation" onclick={dismiss}></button>
  <div
    bind:this={panel}
    class="drawer-panel"
    role="dialog"
    aria-modal="true"
    aria-label="Navigation"
    tabindex="-1"
    onkeydown={keys}
  >
    <slot />
  </div>
</div>
