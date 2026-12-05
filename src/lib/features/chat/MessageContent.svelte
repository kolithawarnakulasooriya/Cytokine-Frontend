<script lang="ts">
  import { markdownTokens, safeMarkdown } from './markdown';
  import CodeBlock from './CodeBlock.svelte';
  export let content: string;
  $: tokens = markdownTokens(content);
</script>

<div class="markdown">
  {#each tokens as token, index (index)}{#if token.type === 'code'}<CodeBlock
        code={token.text}
        language={token.lang ?? 'text'}
      />{:else}{@html safeMarkdown(token.raw)}{/if}{/each}
</div>
