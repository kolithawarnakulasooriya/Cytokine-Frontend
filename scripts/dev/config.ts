export function developmentConfig(env: Record<string, string | undefined>) {
  const mode = env.CYTOKINE_MODE ?? 'real';
  if (!['mock', 'real'].includes(mode)) throw new Error('CYTOKINE_MODE must be mock or real.');
  if (mode === 'mock') {
    if (env.NODE_ENV === 'production') throw new Error('Mock mode is development-only.');
    return { mode, origin: 'http://127.0.0.1:4174' };
  }
  if (!env.CYTOKINE_BFF_ORIGIN)
    throw new Error('Set CYTOKINE_BFF_ORIGIN for real mode, or use npm run dev:mock.');
  const url = new URL(env.CYTOKINE_BFF_ORIGIN);
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw new Error('CYTOKINE_BFF_ORIGIN must be an HTTP(S) origin without credentials or paths.');
  return { mode, origin: url.origin };
}
