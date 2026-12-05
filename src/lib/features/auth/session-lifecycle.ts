import { get } from 'svelte/store';
import { restore, session } from './session-store';
export function safeReturnPath(value: string | null) {
  if (
    !value ||
    !/^\/(?:c\/[^/?#]+)?$/.test(value) ||
    value.includes('\\') ||
    /%2f|%5c/i.test(value)
  )
    return '/';
  return value;
}
export function watchSession() {
  let timer: ReturnType<typeof setTimeout>;
  const unsubscribe = session.subscribe((value) => {
    clearTimeout(timer);
    if (value.status === 'authenticated' && value.data && !value.pending) {
      const delay = Math.max(1000, Date.parse(value.data.idle_expires_at) - Date.now() + 50);
      timer = setTimeout(() => void restore(), Math.min(delay, 2_147_483_647));
    }
  });
  const focus = () => {
    if (get(session).status === 'authenticated') void restore();
  };
  window.addEventListener('focus', focus);
  return () => {
    clearTimeout(timer);
    unsubscribe();
    window.removeEventListener('focus', focus);
  };
}
