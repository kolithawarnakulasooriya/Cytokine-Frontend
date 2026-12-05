<script lang="ts">
  import { tick } from 'svelte';
  import { models, loadModels, chooseModel } from './model-store';
  import { conversation } from '../chat/conversation-store';
  import Icon from '../../components/ui/Icon.svelte';
  let open = false,
    query = '';
  let trigger: HTMLButtonElement;
  let search: HTMLInputElement;
  let list: HTMLDivElement;
  $: id = $conversation?.chat?.model_id ?? $conversation?.modelId ?? $models.data?.default_model_id;
  $: selected = $models.data?.items.find((item) => item.id === id);
  $: locked = !!(
    $conversation?.pending ||
    $conversation?.modelPending ||
    $conversation?.needsRefresh ||
    $conversation?.chat?.active_run_id
  );
  $: filtered = ($models.data?.items ?? []).filter((item) =>
    `${item.name} ${item.provider}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function toggle() {
    open = !open;
    query = '';
    if (open) {
      await tick();
      search?.focus();
    }
  }
  async function choose(value: string) {
    open = false;
    trigger.focus();
    await chooseModel(value);
  }
  function keys(event: KeyboardEvent) {
    if (!open) return;
    if (event.key === 'Escape') {
      open = false;
      trigger.focus();
      event.preventDefault();
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const options = [...list.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const at = options.indexOf(document.activeElement as HTMLButtonElement);
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? options.length - 1
            : (at + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      options[next]?.focus();
      event.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={keys} />
<div class="model-selector">
  <button
    bind:this={trigger}
    class="model-trigger"
    aria-label="Choose model"
    aria-haspopup="listbox"
    aria-expanded={open}
    disabled={locked || $models.loading}
    onclick={toggle}
  >
    <span class="model-symbol"><Icon name="spark" size={18} /></span><span>
      {selected?.name ??
        (id ? 'Model unavailable' : 'Choose a model')}{#if selected && !selected.available}<small>
          Unavailable
        </small>{/if}
    </span><Icon name="chevron" size={16} />
  </button>
  {#if open}<button
      class="selector-dismiss"
      aria-label="Close model selector"
      onclick={() => (open = false)}
    ></button>
    <div class="model-popover">
      <div class="model-search">
        <Icon name="search" size={17} /><input
          bind:this={search}
          bind:value={query}
          aria-label="Search models"
          placeholder="Search models…"
        />
      </div>
      <div class="model-options" role="listbox" aria-label="Available models" bind:this={list}>
        {#each filtered as model (model.id)}<button
            role="option"
            aria-selected={model.id === id}
            disabled={!model.available || !model.capabilities.chat}
            onclick={() => void choose(model.id)}
          >
            <span class="model-symbol"><Icon name="spark" size={17} /></span><span>
              <strong>{model.name}</strong><small>
                {model.provider} · {model.available ? 'Available' : 'Unavailable'}
              </small>
            </span>{#if model.id === id}<Icon name="check" size={17} />{/if}
          </button>{/each}
      </div>
      {#if !filtered.length}<p class="model-empty">
          {query ? 'No matching models.' : 'No models are available to this account.'}
        </p>{/if}
    </div>{/if}
  {#if $models.error}<div class="model-error" role="status">
      Models could not be loaded. <button class="text-button" onclick={() => void loadModels()}>
        Retry
      </button>
    </div>{/if}
</div>
