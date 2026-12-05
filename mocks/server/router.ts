import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import type { Store } from './store';
import type { SubmitTurnRequest } from '../../src/lib/api/types';
import * as validators from '../../src/lib/api/generated/validators.js';
import { authRoute } from './auth';
import { body, deny, failure, json, validated } from './http';
import { authenticated, mutationCheck, sessionFor } from './sessions';
import { catalog, permittedModel } from './models';
import { listChats, listMessages, ownedChat } from './chats';
import { action } from './idempotency';
import { checkVersion, createChat, submitTurn } from './chat-mutations';
import { timestamp } from './store';
import { subscribe } from './events';
import { cancelMockRun } from './runs';

export async function router(store: Store, req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Request-ID', randomUUID());
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/v1/'))
      deny(404, 'RESOURCE_NOT_FOUND', 'Resource is unavailable.');
    const path = url.pathname.slice(7);
    if (await authRoute(store, req, res, path)) return;
    const session = authenticated(sessionFor(store, req));
    const userId = session.user.id;
    if (req.method !== 'GET') mutationCheck(store, req, session);
    if (path === '/models' && req.method === 'GET') return json(res, 200, catalog(store));
    if (path === '/chats' && req.method === 'GET') {
      if (store.faults.listDelay)
        await new Promise((resolve) => setTimeout(resolve, store.faults.listDelay));
      if (store.faults.listFailure)
        deny(503, 'SERVICE_UNAVAILABLE', 'Conversation history could not be loaded.');
      return json(res, 200, listChats(store, userId, url));
    }
    if (path === '/chats' && req.method === 'POST') {
      const input = validated<{ model_id: string }>(
        await body(req),
        validators.validateCreateChatRequest,
      );
      const result = action(store, req, `${userId}:create`, input, () =>
        createChat(store, userId, input.model_id),
      );
      session.touched = store.now();
      return json(res, result.status, result.value);
    }
    const chatMatch = path.match(/^\/chats\/([^/]+)(\/messages)?$/);
    if (chatMatch) {
      const saved = ownedChat(store, userId, decodeURIComponent(chatMatch[1]));
      if (req.method === 'GET')
        return json(res, 200, chatMatch[2] ? listMessages(saved, url) : saved.chat);
      if (req.method === 'PATCH' && !chatMatch[2]) {
        const input = validated<{ model_id: string; expected_version: number }>(
          await body(req),
          validators.validateUpdateChatModelRequest,
        );
        checkVersion(saved, input.expected_version);
        permittedModel(store, input.model_id);
        saved.chat.model_id = input.model_id;
        saved.chat.version++;
        saved.chat.updated_at = timestamp(store);
        session.touched = store.now();
        return json(res, 200, saved.chat);
      }
      if (req.method === 'POST' && chatMatch[2]) {
        const input = validated<SubmitTurnRequest>(
          await body(req),
          validators.validateSubmitTurnRequest,
        );
        const result = action(store, req, `${userId}:turn:${saved.chat.id}`, input, () => {
          if (store.faults.turnRateLimited)
            deny(429, 'RATE_LIMITED', 'Please wait before sending another message.');
          if (store.faults.turnUnavailable)
            deny(503, 'INFERENCE_UNAVAILABLE', 'The model is temporarily unavailable.');
          return submitTurn(store, saved, input);
        });
        session.touched = store.now();
        if (store.faults.lostAcknowledgment) {
          store.faults.lostAcknowledgment = false;
          res.destroy();
          return;
        }
        return json(res, result.status, result.value);
      }
    }
    const runMatch = path.match(/^\/runs\/([^/]+)(\/(events|cancel))?$/);
    if (runMatch) {
      const saved = store.runs.get(decodeURIComponent(runMatch[1]));
      if (!saved) deny(404, 'RESOURCE_NOT_FOUND', 'Response is unavailable.');
      ownedChat(store, userId, saved.run.chat_id);
      if (req.method === 'GET' && runMatch[3] === 'events')
        return subscribe(store, saved, session, req, res, url);
      if (req.method === 'GET' && !runMatch[3]) return json(res, 200, { run: saved.run });
      if (req.method === 'POST' && runMatch[3] === 'cancel') {
        validated(await body(req), validators.validateEmptyObject);
        const result = cancelMockRun(store, saved);
        session.touched = store.now();
        return json(res, 202, result);
      }
    }
    deny(404, 'RESOURCE_NOT_FOUND', 'Resource is unavailable.');
  } catch (error) {
    failure(res, error);
  }
}
