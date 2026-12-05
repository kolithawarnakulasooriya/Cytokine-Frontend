import type { Faults } from './store';
export const runScenarios: Record<string, Partial<Faults>> = {
  'turn-rate-limited': { turnRateLimited: true },
  'turn-unavailable': { turnUnavailable: true },
  'session-expiry': { expireDuringRun: true },
  'cancel-race': { cancelRace: true },
  'lost-ack': { lostAcknowledgment: true },
  'duplicate-events': { streamDuplicate: true },
  'event-gap': { streamGap: true },
  'malformed-events': { streamMalformed: true },
  'expired-events': { replayExpired: true },
  'inference-unavailable': { inferenceFailure: true },
  'run-timeout': { timeout: true },
  'early-eof': { streamEof: true },
};
