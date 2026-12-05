import type { Faults, Store } from './store';
export const authScenarios: Record<string, Partial<Faults>> = {
  'rate-limited': { rateLimited: true },
  'logout-failure': { logoutFailure: true },
};
export function expireSessions(store: Store) {
  for (const session of store.sessions.values()) session.touched = store.now() - 31 * 60_000;
}
