import { expect, it } from 'vitest';
import { applyEvent } from './turn-state';

it('ignores duplicates, rejects gaps/foreign identities, and preserves the run lock after content completion', () => {
  const base = { runId: 'r', messageId: 'm', seq: 0, content: '', status: 'queued' } as const;
  const event = { run_id: 'r', message_id: 'm', seq: 1, type: 'message.delta', delta: 'Hello' };
  const next = applyEvent(base, event);
  expect(next.content).toBe('Hello');
  expect(applyEvent(next, event)).toBe(next);
  expect(() => applyEvent(next, { ...event, seq: 3 })).toThrow('gap');
  expect(() => applyEvent(next, { ...event, run_id: 'other', seq: 2 })).toThrow('identity');
  const contentDone = applyEvent(next, {
    ...event,
    seq: 2,
    type: 'message.completed',
    content: 'Hello world',
  });
  expect(contentDone.status).toBe('running');
  expect(
    applyEvent(contentDone, { ...event, seq: 3, type: 'run.cancelled', chat_version: 3 }).status,
  ).toBe('cancelled');
});
it('handles queued, optional, completed, failed and late terminal events', () => {
  const state = {
    runId: 'r',
    messageId: 'm',
    seq: 0,
    content: 'Partial',
    status: 'queued' as const,
  };
  const started = applyEvent(state, { type: 'run.started', run_id: 'r', seq: 1 });
  expect(started.status).toBe('running');
  const optional = applyEvent(started, { type: 'optional.metric', run_id: 'r', seq: 2 });
  expect(optional.content).toBe('Partial');
  const done = applyEvent(optional, {
    type: 'run.completed',
    run_id: 'r',
    message_id: 'm',
    seq: 3,
  });
  expect(done.status).toBe('completed');
  expect(() => applyEvent(done, { type: 'run.started', run_id: 'r', seq: 4 })).toThrow('terminal');
  const failed = applyEvent(started, {
    type: 'run.failed',
    run_id: 'r',
    message_id: 'm',
    seq: 2,
    error: { message: 'Safe failure' },
  });
  expect(failed.error).toBe('Safe failure');
  expect(failed.content).toBe('Partial');
});
