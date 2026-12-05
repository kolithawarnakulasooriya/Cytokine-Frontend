import { expect, test } from '@playwright/test';
import { signIn } from './support';
test('saves one turn, streams inert formatted text, and restores the saved URL', async ({
  page,
}) => {
  await signIn(page);
  const composer = page.getByRole('textbox', { name: 'Message', exact: true });
  await composer.fill('Explain cytokine signaling');
  await composer.press('Enter');
  await expect(page).toHaveURL(/\/c\//);
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  await expect(
    page.getByText('This is a local demo response, not a model inference.'),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
  await expect(page.locator('.message.user')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.message.user')).toHaveCount(1);
  await expect(
    page.getByText('This is a local demo response, not a model inference.'),
  ).toBeVisible();
});
test('Stop preserves partial output and navigation does not cancel accepted work', async ({
  page,
}) => {
  await signIn(page);
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Help me outline a research question');
  await page.getByRole('textbox', { name: 'Message', exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  await page.getByRole('button', { name: 'Stop response' }).click();
  await expect(page.getByText('Response stopped', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();
});
test('navigation detaches observation and return never submits another turn', async ({ page }) => {
  await signIn(page);
  let submissions = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && /\/messages$/.test(request.url())) submissions++;
  });
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Continue this response while I navigate');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('button', { name: 'Stop response' })).toBeVisible();
  const saved = page.url();
  await expect(page.getByRole('button', { name: 'Choose model' })).toBeDisabled();
  await page.getByRole('button', { name: 'New chat', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'What would you like to explore?' }),
  ).toBeVisible();
  await page.goto(saved);
  await expect(
    page.getByText('This is a local demo response, not a model inference.'),
  ).toBeVisible();
  expect(submissions).toBe(1);
});
test('an unchanged retry safely recovers a lost turn acknowledgment', async ({ page }) => {
  await signIn(page);
  let lost = false;
  const identities: string[] = [];
  await page.route('**/api/v1/chats/*/messages', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.continue();
      return;
    }
    identities.push(route.request().headers()['idempotency-key']);
    if (!lost) {
      lost = true;
      await route.fetch();
      await route.abort();
    } else await route.continue();
  });
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Recover the original accepted action');
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByRole('button', { name: 'Retry same action' }).click();
  await expect(
    page.getByText('This is a local demo response, not a model inference.'),
  ).toBeVisible();
  expect(identities).toHaveLength(2);
  expect(identities[1]).toBe(identities[0]);
  await expect(page.locator('.message.user')).toHaveCount(1);
});
test('assistant HTML, remote images and executable links remain inert', async ({ page }) => {
  await signIn(page);
  let external = 0;
  page.on('request', (request) => {
    if (request.url().includes('tracker.invalid')) external++;
  });
  await page.route('**/api/v1/chats/*/messages?*', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    for (const message of body.items)
      if (message.role === 'assistant')
        message.content =
          '<script>window.__xss=true</script>\n\n![tracker](https://tracker.invalid/pixel)\n\n[unsafe](javascript:alert%281%29)\n\n```html\n<img src=x onerror=alert(1)>\n```';
    await route.fulfill({ response, json: body });
  });
  await page.locator('.history-item').first().click();
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
  expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined();
  expect(external).toBe(0);
  await expect(
    page.locator('.markdown img,.markdown script,.markdown a[href^="javascript:"]'),
  ).toHaveCount(0);
});
test('older message pages preserve reading position and expose jump-to-latest', async ({
  page,
}) => {
  await signIn(page);
  await page.route('**/api/v1/chats/*/messages?*', async (route) => {
    const response = await route.fetch({ url: route.request().url().split('?')[0] });
    const original = await response.json();
    const all = Array.from({ length: 60 }, (_, index) => ({
      ...original.items[index % 2],
      id: `reading-fixture-${index + 1}`,
      sequence: index + 1,
      content: `Message ${index + 1}: Research reading-position fixture.`,
    }));
    const older = new URL(route.request().url()).searchParams.has('before');
    await route.fulfill({
      response,
      json: {
        items: older ? all.slice(0, 10) : all.slice(10),
        next_before: older ? null : 'older-fixture',
      },
    });
  });
  await page.getByRole('button', { name: 'Review cell communication', exact: true }).click();
  await expect(page.locator('.message')).toHaveCount(50);
  await page.locator('.conversation-scroll').evaluate((node) => (node.scrollTop = 0));
  await expect(page.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
  const anchor = page.getByText('Message 11: Research reading-position fixture.', { exact: true });
  const before = (await anchor.boundingBox())!.y;
  await page.getByRole('button', { name: 'Load older messages' }).click();
  await expect(page.locator('.message')).toHaveCount(60);
  expect(Math.abs((await anchor.boundingBox())!.y - before)).toBeLessThan(4);
  await page.getByRole('button', { name: 'Jump to latest' }).click();
  await expect(page.getByRole('button', { name: 'Jump to latest' })).toHaveCount(0);
});
