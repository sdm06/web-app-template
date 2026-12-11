import { expect, test } from '@playwright/test';

const marketingPages = [
  { path: '/about', heading: 'A foundation for shipping' },
  { path: '/contact', heading: 'Contact us' },
  { path: '/changelog', heading: 'Changelog' },
  { path: '/docs', heading: 'Documentation' },
  { path: '/privacy', heading: 'Privacy Policy' },
  { path: '/terms', heading: 'Terms of Service' },
  { path: '/cookie-policy', heading: 'Cookie Policy' },
];

for (const { path, heading } of marketingPages) {
  test(`renders ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: heading, exact: false }).first()).toBeVisible();
  });
}

test.describe('Demo dashboard', () => {
  test('renders without Supabase credentials', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
    await expect(page.getByText('Welcome back, Demo User')).toBeVisible();
  });

  test('renders billing with the demo subscription', async ({ page }) => {
    await page.goto('/dashboard/billing');
    await expect(page.getByRole('heading', { name: 'Billing', exact: true })).toBeVisible();
    await expect(page.getByText('Demo mode', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Current plan' })).toBeVisible();
  });

  test('renders account settings', async ({ page }) => {
    await page.goto('/dashboard/account');
    await expect(page.getByRole('heading', { name: 'Account settings' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Profile' })).toBeVisible();
  });
});

test('footer links resolve', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Privacy Policy' }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
});

test.describe('Mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens the mobile menu and navigates', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: 'Pricing' }).click();

    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole('heading', { name: 'Simple, transparent pricing' })).toBeVisible();
  });
});
