<script lang="ts">
  import { goto } from '$app/navigation';
  import { session, restore } from '#lib/features/auth/session-store.ts';
  import { safeReturnPath } from '#lib/features/auth/session-lifecycle.ts';
  import SignInForm from '#lib/features/auth/SignInForm.svelte';
  import Brand from '#lib/components/ui/Brand.svelte';
  import AsyncState from '#lib/components/ui/AsyncState.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { toggleTheme } from '#lib/features/theme/theme-store.ts';
  const demo = __DEMO__;
  function redirect() {
    void goto(safeReturnPath(new URLSearchParams(location.search).get('returnTo')), {
      replace: true,
    });
  }
  $: if ($session.status === 'authenticated') redirect();
</script>

<div class="auth-page">
  <header class="auth-header">
    <Brand /><button class="icon-button" aria-label="Switch color theme" onclick={toggleTheme}>
      <Icon name="sun" />
    </button>
  </header>
  <main class="auth-main">
    {#if $session.status === 'unknown' || $session.status === 'loading'}<AsyncState
        title="Opening your workspace…"
      />
    {:else if $session.status === 'error'}<AsyncState
        title="Connection unavailable"
        description={$session.error}
        retry={() => void restore()}
      />
    {:else}<div class="auth-card">
        <div class="auth-emblem"><Brand compact /></div>
        <span class="eyebrow">YOUR RESEARCH, CONNECTED</span>
        <h1>Welcome to Cytokine</h1>
        <p class="auth-intro">
          A space for questions, ideas, and discovery.<br />Sign in to continue your work.
        </p>
        <SignInForm onSuccess={redirect} />
        <p class="auth-help">Use the account provided by your workspace administrator.</p>
      </div>{/if}
  </main>
  <footer class="auth-footer">
    <span>Thoughtful questions. Meaningful discoveries.</span>{#if demo}<span class="demo-badge">
        Demo workspace
      </span>{/if}
  </footer>
</div>
