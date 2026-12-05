// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/svelte';
import MessageComposer from './MessageComposer.svelte';
import { newConversation, publish } from './conversation-store';
import { models } from '../models/model-store';
afterEach(cleanup);
beforeEach(() => {
  newConversation();
  models.set({
    data: {
      items: [{ id: 'm', available: true, capabilities: { chat: true } }] as any,
      default_model_id: 'm',
    },
    loading: false,
    error: '',
  });
});
it('guards blank text, respects Shift+Enter/IME, and submits Enter once', async () => {
  const submit = vi.fn();
  render(MessageComposer, { submit, stop: vi.fn() });
  const input = screen.getByRole('textbox', { name: 'Message' });
  expect((screen.getByRole('button', { name: 'Send message' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  await fireEvent.input(input, { target: { value: 'Hello' } });
  await fireEvent.keyDown(input, { key: 'Enter', shiftKey: true });
  await fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  expect(submit).not.toHaveBeenCalled();
  await fireEvent.keyDown(input, { key: 'Enter' });
  expect(submit).toHaveBeenCalledOnce();
});
it('disables Send for oversized text and keeps Stop locked while cancelling', async () => {
  const view = newConversation();
  publish(view.key, { draft: '🧬'.repeat(32001) });
  const stop = vi.fn();
  render(MessageComposer, { submit: vi.fn(), stop });
  expect((screen.getByRole('button', { name: 'Send message' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  publish(view.key, { run: { id: 'r', status: 'running' } as any });
  await vi.waitFor(() =>
    expect(screen.getByRole('button', { name: 'Stop response' })).toBeTruthy(),
  );
  await fireEvent.click(screen.getByRole('button', { name: 'Stop response' }));
  expect(stop).toHaveBeenCalledOnce();
  publish(view.key, { run: { id: 'r', status: 'cancelling' } as any });
  await vi.waitFor(() =>
    expect(
      (screen.getByRole('button', { name: 'Stop response' }) as HTMLButtonElement).disabled,
    ).toBe(true),
  );
});
