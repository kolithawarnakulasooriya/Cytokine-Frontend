import { describe, expect, it } from 'vitest';
import { developmentConfig } from './config';

describe('explicit development mode', () => {
  it('requires an origin for real mode and never silently selects a mock', () => {
    expect(() => developmentConfig({})).toThrow('CYTOKINE_BFF_ORIGIN');
    expect(developmentConfig({ CYTOKINE_BFF_ORIGIN: 'http://localhost:9000' }).mode).toBe('real');
    expect(developmentConfig({ CYTOKINE_MODE: 'mock' }).origin).toBe('http://127.0.0.1:4174');
  });
  it('rejects invalid origins and test modes in production', () => {
    expect(() => developmentConfig({ CYTOKINE_BFF_ORIGIN: 'ftp://localhost' })).toThrow();
    expect(() => developmentConfig({ CYTOKINE_MODE: 'mock', NODE_ENV: 'production' })).toThrow();
    expect(() => developmentConfig({ CYTOKINE_MODE: 'other' })).toThrow();
  });
});
