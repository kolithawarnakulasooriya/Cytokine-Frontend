import { expect, test } from '@playwright/test';
test('demo shell supports a theme and responsive navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_USERNAME!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.CYTOKINE_MOCK_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'What would you like to explore?' }),
  ).toBeVisible();
  await expect(page.getByText('Demo workspace', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Switch color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('textbox', { name: 'Search conversations' })).toBeVisible();
});
