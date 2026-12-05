import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { signIn } from './support';
const directory = 'specs/001-initialize-frontend/validation/screenshots';
test('keyboard navigation and responsive light/dark layouts', async ({ page, browser }) => {
  mkdirSync(directory, { recursive: true });
  await page.goto('/auth');
  await page.mouse.move(0, 0);
  await page.screenshot({ animations: 'disabled', path: `${directory}/sign-in.png` });
  await signIn(page);
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.mouse.move(0, 0);
    await page.screenshot({
      animations: 'disabled',
      path: `${directory}/workspace-${width}-light.png`,
    });
  }
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
  await page.getByRole('button', { name: 'Choose model' }).click();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Choose model' })).toBeFocused();
  await page.getByRole('button', { name: 'Switch color theme' }).click();
  await expect(page.locator('.prompt-cards button').first()).toHaveCSS(
    'background-color',
    'rgb(32, 39, 37)',
  );
  await page.mouse.move(0, 0);
  await page.screenshot({ animations: 'disabled', path: `${directory}/workspace-360-dark.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.mouse.move(0, 0);
  await page.screenshot({ animations: 'disabled', path: `${directory}/workspace-1440-dark.png` });
  await page.getByRole('button', { name: 'Switch color theme' }).click();
  await page.locator('.history-item').first().click();
  await expect(page.getByText('This is a seeded demo conversation.')).toBeVisible();
  await page.mouse.move(0, 0);
  await page.screenshot({ animations: 'disabled', path: `${directory}/saved-chat.png` });
  test.info().annotations.push({ type: 'browser', description: browser.version() });
});
