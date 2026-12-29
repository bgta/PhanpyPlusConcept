// @ts-check
import { expect, test } from '@playwright/test';

test('has welcome page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#welcome h1')).toHaveText('Phanpy+');
  await expect(page).toHaveTitle('Phanpy+');
  await expect(page.locator('#welcome .desc')).toContainText(
    'Google+-inspired Masonry feed',
  );
  await expect(
    page.getByRole('heading', { name: 'Google+-inspired Masonry feed' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'One column on mobile' }),
  ).toBeVisible();
  await expect(page.locator('#device-showcase')).toHaveCount(0);
  await expect(page.locator('#welcome .sections img')).toHaveCount(0);
  await expect(page.locator('#welcome footer')).toContainText(
    'independent experimental fork',
  );
  await expect(
    page.getByRole('link', { name: 'Log in with Mastodon' }),
  ).toBeVisible();
});

test('loads post page and works', async ({ page }) => {
  await page.route('**/api/v1/statuses/123', async (route) => {
    await route.fulfill({
      json: {
        id: '123',
        created_at: '2024-01-01T12:00:00.000Z',
        account: {
          id: '1',
          username: 'testuser',
          display_name: 'Test User',
          acct: 'testuser@test.social',
        },
        content: '<p>This is a test post</p>',
      },
    });
  });

  await page.route('**/api/v1/statuses/123/context', async (route) => {
    await route.fulfill({
      json: {
        ancestors: [],
        descendants: [],
      },
    });
  });

  await page.goto('/#/test.social/s/123');
  await expect(page.locator('text=This is a test post')).toBeVisible();
});
