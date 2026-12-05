import { createServer } from 'node:http';
import { createStore, type ProvisionedUser } from './store';
import { router } from './router';
import { authScenarios } from './auth-scenarios';
import { chatScenarios } from './chat-scenarios';
import { runScenarios } from './run-scenarios';
export async function createMockServer(options: {
  users: ProvisionedUser[];
  now?: () => number;
  port?: number;
  allowedOrigins?: string[];
  scenario?: string;
}) {
  if (process.env.NODE_ENV === 'production')
    throw new Error('The mock server is development-only.');
  const state = createStore(options.users, options.now);
  if (options.scenario) {
    const scenario = { ...authScenarios, ...chatScenarios, ...runScenarios }[options.scenario];
    if (!scenario) throw new Error('Unknown mock scenario');
    Object.assign(state.faults, scenario);
  }
  const server = createServer((req, res) => {
    void router(state, req, res);
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(options.port ?? 0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No loopback address');
  const origin = `http://127.0.0.1:${address.port}`;
  state.allowedOrigins = new Set([origin, ...(options.allowedOrigins ?? [])]);
  return {
    origin,
    state,
    close: async () => {
      for (const run of state.runs.values()) {
        clearTimeout(run.timer);
        clearTimeout(run.deadline);
        for (const res of run.subscribers) res.end();
      }
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
    },
  };
}
