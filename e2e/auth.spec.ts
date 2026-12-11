import { expect, test } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should show login form', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Sign in');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show validation errors', async ({ page }) => {
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Invalid email address')).toBeVisible();
    await expect(page.locator('text=Password must be at least 8 characters')).toBeVisible();
  });

  test('should navigate to signup', async ({ page }) => {
    await page.click('a:has-text("Sign up")');
    await expect(page).toHaveURL(/.*signup/);
    await expect(page.locator('h1')).toContainText('Create an account');
  });

  test('should navigate to forgot password', async ({ page }) => {
    await page.click('a:has-text("Forgot password?")');
    await expect(page).toHaveURL(/.*forgot-password/);
    await expect(page.locator('h1')).toContainText('Forgot password');
  });
});

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load landing page', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Build your SaaS faster');
    await expect(page.locator('a:has-text("Get Started")')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Read the docs' }).first()).toBeVisible();
  });

  test('should navigate to pricing', async ({ page }) => {
    await page.click('a:has-text("Pricing")');
    await expect(page).toHaveURL(/.*pricing/);
    await expect(page.locator('h1')).toContainText('Simple, transparent pricing');
  });

  test('should show features section', async ({ page }) => {
    await expect(page.locator('text=Everything you need to launch your SaaS')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Authentication', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Payments', exact: true })).toBeVisible();
  });
});

test.describe('Pricing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pricing');
  });

  test('should show all three plans', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Free', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pro', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Enterprise', exact: true })).toBeVisible();
  });

  test('should switch billing interval', async ({ page }) => {
    await expect(page.getByText('$29')).toBeVisible();
    await page.getByRole('button', { name: 'Yearly' }).click();
    await expect(page.getByText('$279')).toBeVisible();
  });

  test('should highlight popular plan', async ({ page }) => {
    await expect(page.getByText('Most popular')).toBeVisible();
  });
});
