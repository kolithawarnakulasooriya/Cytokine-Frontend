import type { Run } from '../../api/types';
import type { EventEnvelope } from '../../api/stream';
export type TurnState = {
  runId: string;
  messageId: string;
  seq: number;
  content: string;
  status: Run['status'];
  error?: string;
  messageComplete?: boolean;
};
export const isTerminal = (status: Run['status']) =>
  ['completed', 'failed', 'cancelled'].includes(status);
export function applyEvent(state: TurnState, event: EventEnvelope): TurnState {
  if (event.run_id !== state.runId || (event.message_id && event.message_id !== state.messageId))
    throw new Error('Stream identity mismatch');
  if (event.seq <= state.seq) return state;
  if (event.seq !== state.seq + 1) throw new Error('Stream sequence gap');
  if (isTerminal(state.status)) throw new Error('Event after terminal outcome');
  const next = { ...state, seq: event.seq };
  if (event.type === 'run.started') next.status = 'running';
  if (event.type === 'message.delta') {
    next.content += event.delta;
    next.status = 'running';
  }
  if (event.type === 'message.completed') {
    next.content = event.content;
    next.messageComplete = true;
    next.status = 'running';
  }
  if (event.type === 'run.completed') {
    next.status = 'completed';
    next.messageComplete = true;
  }
  if (event.type === 'run.cancelled') next.status = 'cancelled';
  if (event.type === 'run.failed') {
    next.status = 'failed';
    next.error = event.error.message;
  }
  return next;
}
