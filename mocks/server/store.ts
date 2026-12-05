import type { ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import type { Chat, Message, Run, User } from '../../src/lib/api/types';
import { demoTitles } from '../fixtures/chats';
import { demoModels } from '../fixtures/models';

export type ProvisionedUser = User & { password: string };
export type Session = {
  id: string;
  csrf: string;
  user: User | null;
  created: number;
  touched: number;
};
export type SavedChat = { owner: string; chat: Chat; messages: Message[] };
export type SavedRun = {
  run: Run;
  events: Record<string, any>[];
  subscribers: Set<ServerResponse>;
  timer?: ReturnType<typeof setTimeout>;
  deadline?: ReturnType<typeof setTimeout>;
  terminalAt?: number;
};
export type Faults = {
  turnRateLimited?: boolean;
  turnUnavailable?: boolean;
  expireDuringRun?: boolean;
  cancelRace?: boolean;
  emptyHistory?: boolean;
  logoutFailure?: boolean;
  rateLimited?: boolean;
  emptyCatalog?: boolean;
  unavailableModel?: boolean;
  listDelay?: number;
  listFailure?: boolean;
  lostAcknowledgment?: boolean;
  streamGap?: boolean;
  streamDuplicate?: boolean;
  streamMalformed?: boolean;
  replayExpired?: boolean;
  inferenceFailure?: boolean;
  timeout?: boolean;
  streamEof?: boolean;
};
export function createStore(users: ProvisionedUser[], now = Date.now) {
  const chats = new Map<string, SavedChat>();
  for (const user of users) {
    for (let i = 0; i < 38; i++) {
      const id = randomUUID();
      const time = new Date(now() - i * 3_600_000).toISOString();
      const title =
        demoTitles[i % demoTitles.length] + (i >= demoTitles.length ? ` · ${i + 1}` : '');
      const model_id = 'demo-reasoning';
      const run_id = randomUUID();
      chats.set(id, {
        owner: user.id,
        chat: {
          id,
          title,
          model_id,
          version: 1,
          active_run_id: null,
          created_at: time,
          updated_at: time,
        },
        messages: [
          {
            id: randomUUID(),
            chat_id: id,
            sequence: 1,
            role: 'user',
            content: `Help me explore ${title.toLowerCase()}.`,
            status: 'complete',
            client_message_id: randomUUID(),
            model_id: null,
            run_id: null,
            last_event_seq: null,
            created_at: time,
            updated_at: time,
          },
          {
            id: randomUUID(),
            chat_id: id,
            sequence: 2,
            role: 'assistant',
            content:
              'Let’s organize the question into a clear research outline.\n\n1. Define the biological context.\n2. Identify the signaling components.\n3. Compare the available evidence.\n\n**Where would you like to begin?**\n\nThis is a seeded demo conversation.',
            status: 'complete',
            client_message_id: null,
            model_id,
            run_id,
            last_event_seq: 4,
            created_at: time,
            updated_at: time,
          },
        ],
      });
    }
  }
  return {
    now,
    chats,
    users,
    sessions: new Map<string, Session>(),
    runs: new Map<string, SavedRun>(),
    idempotency: new Map<
      string,
      { body: string; status: number; value: unknown; created: number }
    >(),
    models: structuredClone(demoModels),
    faults: {} as Faults,
    allowedOrigins: new Set<string>(),
    attempts: new Map<string, { count: number; until: number }>(),
  };
}
export type Store = ReturnType<typeof createStore>;
export const terminal = (status: Run['status']) =>
  ['completed', 'failed', 'cancelled'].includes(status);
export const timestamp = (store: Store) => new Date(store.now()).toISOString();
