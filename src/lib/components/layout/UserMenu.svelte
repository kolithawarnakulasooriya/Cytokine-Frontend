<script lang="ts">
  import { session, signOut } from '../../features/auth/session-store';
  import Icon from '../ui/Icon.svelte';
  let open = false;
</script>

<div class="user-section">
  {#if open}<div class="account-popover">
      <p>{$session.data?.user.username}</p>
      {#if $session.error}<p class="error-message" role="alert">{$session.error}</p>{/if}<button
        onclick={() => void signOut()}
        disabled={$session.pending}
      >
        <Icon name="logout" size={17} />{$session.pending ? 'Signing out…' : 'Sign out'}
      </button>
    </div>{/if}
  <button
    class="user-menu"
    aria-label="Account menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
  >
    <span class="user-avatar">{$session.data?.user.display_name?.slice(0, 1) ?? 'U'}</span><span
      class="user-details"
    >
      <strong>{$session.data?.user.display_name}</strong><span>Personal workspace</span>
    </span><Icon name="chevron" size={16} />
  </button>
</div>
