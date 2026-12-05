import { expect, type Page } from '@playwright/test';
export async function signIn(page: Page) {
  await page.goto('/auth');
  await page.getByLabel('Username').fill(process.env.CYTOKINE_MOCK_USERNAME!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.CYTOKINE_MOCK_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'What would you like to explore?' }),
  ).toBeVisible();
}
