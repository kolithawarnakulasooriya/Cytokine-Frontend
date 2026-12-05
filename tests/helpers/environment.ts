import { randomUUID } from 'node:crypto';

export function testUsers() {
  return [
    {
      id: 'user-one',
      username: 'analyst-test',
      password: randomUUID(),
      display_name: 'Test Analyst',
    },
    {
      id: 'user-two',
      username: 'reviewer-test',
      password: randomUUID(),
      display_name: 'Test Reviewer',
    },
  ];
}

export function assertLoopback(origin: string) {
  if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname))
    throw new Error('Mock controls require loopback');
}
