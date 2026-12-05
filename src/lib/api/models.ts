import { request } from './client';
import { validateModelCatalog } from './generated/validators.js';
import type { ModelCatalog } from './types';
export async function listModels() {
  const data = await request<ModelCatalog>('/models', validateModelCatalog);
  if (
    new Set(data.items.map((item) => item.id)).size !== data.items.length ||
    (data.default_model_id !== null &&
      !data.items.some(
        (item) => item.id === data.default_model_id && item.available && item.capabilities.chat,
      ))
  )
    throw new Error('Inconsistent model catalog');
  return data;
}
