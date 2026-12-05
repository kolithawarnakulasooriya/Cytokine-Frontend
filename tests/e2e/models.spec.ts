import { expect, test } from '@playwright/test';
import { signIn } from './support';
test('selects exact models and persists a saved-chat selection', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'Choose model' }).click();
  await page.getByLabel('Search models').fill('Precise');
  await page.getByRole('option', { name: /Cytokine Precise/ }).click();
  await expect(page.getByRole('button', { name: 'Choose model' })).toContainText(
    'Cytokine Precise',
  );
  await page.getByRole('button', { name: 'Map the JAK–STAT pathway', exact: true }).click();
  await page.getByRole('button', { name: 'Choose model' }).click();
  await page.getByRole('option', { name: /Cytokine Precise/ }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Choose model' })).toContainText(
    'Cytokine Precise',
  );
});
test('empty and unavailable catalogs require an explicit available choice', async ({ page }) => {
  await page.route('**/api/v1/models', (route) =>
    route.fulfill({ json: { items: [], default_model_id: null } }),
  );
  await signIn(page);
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await page.getByRole('button', { name: 'Choose model' }).click();
  await expect(page.getByText('No models are available to this account.')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.unroute('**/api/v1/models');
  await page.route('**/api/v1/models', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.items = body.items.filter((item: any) => item.id === 'demo-precise');
    body.default_model_id = null;
    await route.fulfill({ response, json: body });
  });
  await page.reload();
  await page.getByRole('button', { name: 'Summarize receptor families', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Choose model' })).toContainText(
    'Model unavailable',
  );
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Wait for a model');
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await page.getByRole('button', { name: 'Choose model' }).click();
  await page.getByRole('option', { name: /Cytokine Precise/ }).click();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
});
test('catalog failure can be retried without submitting or selecting a fallback', async ({
  page,
}) => {
  let failed = true;
  await page.route('**/api/v1/models', (route) =>
    failed
      ? route.fulfill({
          status: 503,
          json: {
            error: {
              code: 'SERVICE_UNAVAILABLE',
              message: 'Models are unavailable.',
              request_id: 'catalog-test',
              retryable: true,
            },
          },
        })
      : route.continue(),
  );
  await signIn(page);
  await expect(page.getByText('Models could not be loaded.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  failed = false;
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Choose model' })).toContainText(
    'Cytokine Reasoning',
  );
});
