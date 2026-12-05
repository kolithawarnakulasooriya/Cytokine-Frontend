import { expect, test } from '@playwright/test';
test('cookie sign-in survives refresh and logout clears private content', async ({
  page,
  context,
}) => {
  await page.goto('/auth');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_USERNAME!);
  await page.getByLabel('Password', { exact: true }).fill('incorrect');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('incorrect');
  await page.getByLabel('Password', { exact: true }).fill(process.env.CYTOKINE_MOCK_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'New chat', exact: true })).toBeVisible();
  const cookie = (await context.cookies()).find((item) => item.name === 'cytokine_session')!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.sameSite).toBe('Lax');
  expect(cookie.path).toBe('/');
  expect(await page.evaluate(() => document.cookie)).not.toContain('cytokine_session');
  await page.reload();
  await expect(page.getByRole('button', { name: 'New chat', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByLabel('Username')).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toMatch(
    /csrf|password|session|messages/,
  );
});
test('restoration hides private data until confirmed and expiry returns to sign-in', async ({
  page,
}) => {
  await page.goto('/auth');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_USERNAME!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.CYTOKINE_MOCK_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('.history-item').first()).toBeVisible();
  let release: () => void = () => {};
  const blocked = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/v1/auth/session', async (route) => {
    await blocked;
    await route.fulfill({
      status: 401,
      json: {
        error: {
          code: 'SESSION_EXPIRED',
          message: 'Please sign in.',
          request_id: 'expiry-test',
          retryable: false,
        },
      },
    });
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Opening your workspace…' })).toBeVisible();
  await expect(page.locator('.history-item')).toHaveCount(0);
  release();
  await expect(page.getByLabel('Username')).toBeVisible();
  await expect(page.locator('.message')).toHaveCount(0);
});
test('switching accounts clears the previous transcript and history while work is active', async ({
  page,
}) => {
  await page.goto('/auth');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_USERNAME!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.CYTOKINE_MOCK_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Private account isolation verification');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  const saved = page.url();
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByLabel('Username')).toBeVisible();
  await page.goto('/auth?returnTo=/');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_SECOND_USERNAME!);
  await page
    .getByLabel('Password', { exact: true })
    .fill(process.env.CYTOKINE_MOCK_SECOND_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'What would you like to explore?' }),
  ).toBeVisible();
  await expect(
    page.locator('.history-item').filter({ hasText: 'Private account isolation verification' }),
  ).toHaveCount(0);
  await expect(page.locator('.message')).toHaveCount(0);
  await page.goto(saved);
  await expect(page.getByRole('heading', { name: 'Conversation unavailable' })).toBeVisible();
});
