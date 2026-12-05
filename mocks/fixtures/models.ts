import type { ModelCatalog } from '../../src/lib/api/types';
export const demoModels: ModelCatalog = {
  items: [
    {
      id: 'demo-reasoning',
      name: 'Cytokine Reasoning',
      provider: 'Demo',
      available: true,
      context_window: 32768,
      capabilities: { chat: true, streaming: true },
    },
    {
      id: 'demo-precise',
      name: 'Cytokine Precise',
      provider: 'Demo',
      available: true,
      context_window: null,
      capabilities: { chat: true, streaming: true },
    },
  ],
  default_model_id: 'demo-reasoning',
};
