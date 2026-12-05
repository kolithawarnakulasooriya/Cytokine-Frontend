<script lang="ts">
  import { session, signIn } from './session-store';
  import Icon from '../../components/ui/Icon.svelte';
  import TextField from '../../components/ui/TextField.svelte';
  export let onSuccess = () => {};
  let username = '',
    password = '',
    visible = false;
  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!username || !password || $session.pending) return;
    const value = password;
    password = '';
    if (await signIn(username, value)) onSuccess();
  }
</script>

<form onsubmit={submit} class="signin-form">
  <TextField
    label="Username"
    id="username"
    name="username"
    autocomplete="username"
    bind:value={username}
    required
    disabled={$session.pending}
    placeholder="Enter your username"
    aria-describedby={$session.error ? 'auth-error' : undefined}
  />
  <div class="field">
    <label for="password">Password</label>
    <div class="password-field">
      <input
        id="password"
        name="password"
        type={visible ? 'text' : 'password'}
        autocomplete="current-password"
        bind:value={password}
        required
        disabled={$session.pending}
        placeholder="Enter your password"
        aria-describedby={$session.error ? 'auth-error' : undefined}
      /><button
        type="button"
        class="icon-button"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        onclick={() => (visible = !visible)}
      >
        <Icon name="eye" size={18} />
      </button>
    </div>
  </div>
  {#if $session.error}<p id="auth-error" class="error-message" role="alert">
      {$session.error}
    </p>{/if}
  <button
    class="primary-button signin-submit"
    type="submit"
    disabled={$session.pending || !username || !password}
  >
    {$session.pending ? 'Signing in…' : 'Sign in'}<Icon name="send" size={18} />
  </button>
</form>
