import { loadEnv, createServer } from 'vite';
import { developmentConfig } from './config';
import { createMockServer } from '../../mocks/server/index';

Object.assign(process.env, { ...loadEnv('development', process.cwd(), ''), ...process.env });
process.env.CYTOKINE_MODE = process.argv.includes('--mock') ? 'mock' : 'real';
const config = developmentConfig(process.env);
let mock: Awaited<ReturnType<typeof createMockServer>> | undefined;
if (config.mode === 'mock') {
  const username = process.env.CYTOKINE_MOCK_USERNAME,
    password = process.env.CYTOKINE_MOCK_PASSWORD;
  if (!username || !password || password === 'replace-with-a-local-throwaway-password')
    throw new Error(
      'Set CYTOKINE_MOCK_USERNAME and a throwaway CYTOKINE_MOCK_PASSWORD in .env.local.',
    );
  const users = [{ id: 'demo-analyst', username, password, display_name: 'Researcher' }];
  const secondName = process.env.CYTOKINE_MOCK_SECOND_USERNAME,
    secondPassword = process.env.CYTOKINE_MOCK_SECOND_PASSWORD;
  if (secondName && secondPassword)
    users.push({
      id: 'demo-reviewer',
      username: secondName,
      password: secondPassword,
      display_name: 'Reviewer',
    });
  mock = await createMockServer({
    users,
    port: 4174,
    allowedOrigins: ['http://127.0.0.1:5173', 'http://localhost:5173'],
    scenario: process.env.CYTOKINE_MOCK_SCENARIO,
  });
}
const vite = await createServer();
await vite.listen();
console.log(
  `Cytokine ${config.mode === 'mock' ? 'demo' : 'real-service'} frontend: http://127.0.0.1:5173`,
);
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await vite.close();
  await mock?.close();
  process.exit(0);
}
process.once('SIGINT', () => void close());
process.once('SIGTERM', () => void close());
