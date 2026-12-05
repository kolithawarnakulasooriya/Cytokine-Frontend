import type { Store } from './store';
import { deny } from './http';
export function catalog(store: Store) {
  if (store.faults.emptyCatalog) return { items: [], default_model_id: null };
  const result = structuredClone(store.models);
  if (store.faults.unavailableModel) {
    result.items[0].available = false;
    result.default_model_id = null;
  }
  return result;
}
export function permittedModel(store: Store, id: string) {
  const model = catalog(store).items.find((item) => item.id === id);
  if (!model) deny(403, 'MODEL_FORBIDDEN', 'This model is unavailable to your account.');
  if (!model.available || !model.capabilities.chat)
    deny(503, 'MODEL_UNAVAILABLE', 'Choose an available model.');
  return model;
}
