<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  let {
    label,
    id,
    value = $bindable(''),
    ...props
  }: Omit<HTMLInputAttributes, 'value'> & { label: string; id: string; value?: string } = $props();
</script>

<div class="field"><label for={id}>{label}</label><input {id} {...props} bind:value /></div>
