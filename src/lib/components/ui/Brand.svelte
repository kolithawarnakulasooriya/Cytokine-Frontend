<script lang="ts">
  export let compact = false;
</script>

<span class="brand">
  <span class="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 32 32">
      <g fill="currentColor">
        <circle cx="10" cy="10" r="4" /><circle cx="23" cy="13" r="3" /><circle
          cx="14"
          cy="24"
          r="3"
        />
      </g><path d="m10 10 13 3-9 11Z" fill="none" stroke="currentColor" stroke-width="1.5" />
    </svg>
  </span>{#if !compact}<span>Cytokine<span class="brand-dot">.</span></span>{/if}
</span>
