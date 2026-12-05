import type { Faults } from './store';
export const chatScenarios: Record<string, Partial<Faults>> = {
  'empty-history': { emptyHistory: true },
  'slow-history': { listDelay: 800 },
  'history-error': { listFailure: true },
  'empty-models': { emptyCatalog: true },
  'unavailable-model': { unavailableModel: true },
};
