import { expect, test } from '@playwright/test';
test('actual HTTPS edge restores a provisioned session and delivers model output', async ({
  page,
  context,
}) => {
  const origin = process.env.CYTOKINE_LIVE_ORIGIN,
    username = process.env.CYTOKINE_LIVE_USERNAME,
    password = process.env.CYTOKINE_LIVE_PASSWORD;
  if (!origin || !username || !password)
    throw new Error(
      'Live acceptance BLOCKED: HTTPS origin and provisioned test credentials are required.',
    );
  if (
    new URL(origin).protocol !== 'https:' ||
    process.env.CYTOKINE_LIVE_ALLOW_TEST_WRITES !== 'yes'
  )
    throw new Error(
      'Live acceptance BLOCKED: authorized HTTPS test-write configuration is required.',
    );
  await page.goto('/auth');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toBeVisible();
  const cookies = await context.cookies();
  expect(
    cookies.some(
      (cookie) =>
        cookie.httpOnly && cookie.secure && cookie.sameSite === 'Lax' && cookie.path === '/',
    ),
  ).toBe(true);
  await page.reload();
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Cytokine authorized live verification: briefly describe cell signaling.');
  let eventStream = false;
  page.on('response', (response) => {
    if (
      response.url().includes('/events?') &&
      response.headers()['content-type']?.includes('text/event-stream')
    )
      eventStream = true;
  });
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page).toHaveURL(/\/c\//);
  await expect(page.locator('.assistant-message .markdown')).not.toBeEmpty();
  expect(eventStream).toBe(true);
  if (await page.getByRole('button', { name: 'Stop response' }).isVisible())
    await page.getByRole('button', { name: 'Stop response' }).click();
  await page.reload();
  await expect(page.locator('.message.user')).toHaveCount(1);
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(page.getByLabel('Username')).toBeVisible();
});
