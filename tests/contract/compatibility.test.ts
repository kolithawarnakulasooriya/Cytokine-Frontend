import { expect, it } from 'vitest';
import {
  compareSchemas,
  checkCompatibility,
  currentSnapshot,
  compareSnapshots,
} from '../../scripts/contracts/check-compatibility';

it('rejects newly required request input and removed required response fields', () => {
  expect(compareSchemas({ required: ['a'] }, { required: ['a', 'b'] }, 'request')).toBe('breaking');
  expect(compareSchemas({ required: ['a'] }, { required: [] }, 'response')).toBe('breaking');
  expect(compareSchemas({ enum: ['a', 'b'] }, { enum: ['a'] }, 'request')).toBe('breaking');
  expect(compareSchemas({ type: 'string' }, { type: 'number' }, 'response')).toBe('breaking');
});
it('resolves immutable snapshot references and detects directed schema and behavior changes', () => {
  const baseline = currentSnapshot();
  expect(compareSnapshots(baseline, structuredClone(baseline))).toBe('compatible');
  const required = structuredClone(baseline);
  required.schemas['auth.schema.json'].$defs.LoginRequest.required.push('new_field');
  expect(compareSnapshots(baseline, required)).toBe('breaking');
  const removed = structuredClone(baseline);
  delete removed.openapi.paths['/auth/session'];
  expect(compareSnapshots(baseline, removed)).toBe('breaking');
  const changed = structuredClone(baseline);
  changed.behavior.policy_sha256 = 'changed';
  expect(compareSnapshots(baseline, changed)).toBe('review-required');
  expect(() => checkCompatibility({ previous: { path: 'previous.json' } })).toThrow('immutable');
});
it('requires explicit initial adoption and does not claim behavioral compatibility', () => {
  expect(checkCompatibility({ initial_adoption: true, previous: null })).toBe('initial-adoption');
  expect(() => checkCompatibility({ initial_adoption: false, previous: null })).toThrow(
    /previous/i,
  );
  expect(
    compareSchemas({ description: 'old policy' }, { description: 'new policy' }, 'request'),
  ).toBe('review-required');
});
