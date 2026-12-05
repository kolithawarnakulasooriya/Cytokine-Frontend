<script lang="ts">
  import { onDestroy } from 'svelte';
  import Icon from '../../components/ui/Icon.svelte';
  export let code: string;
  export let language = 'text';
  let copied = false,
    error = false;
  let timer: ReturnType<typeof setTimeout>;
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
      error = false;
      clearTimeout(timer);
      timer = setTimeout(() => (copied = false), 2000);
    } catch {
      error = true;
    }
  }
  onDestroy(() => clearTimeout(timer));
</script>

<div class="code-block">
  <div class="code-toolbar">
    <span>{language || 'text'}</span><button aria-label="Copy code" onclick={() => void copy()}>
      <Icon name={copied ? 'check' : 'copy'} size={14} />{copied
        ? 'Copied'
        : error
          ? 'Copy unavailable'
          : 'Copy code'}
    </button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must scroll long code.) -->
  <pre tabindex="0" role="region" aria-label="Code sample"><code>{code}</code></pre>
</div>
