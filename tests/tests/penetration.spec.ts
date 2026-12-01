import { expect, test, type Page } from '@playwright/test';

type CredentialName = 'USER_EMAIL' | 'USER_PASSWORD' | 'ADMIN_EMAIL' | 'ADMIN_PASSWORD';

const baseURL = process.env.BASE_URL?.trim();
if (!baseURL) {
  throw new Error('Missing BASE_URL. Set it in .env before running penetration tests.');
}

function appUrl(path: string) {
  return new URL(path, baseURL).toString();
}

function getCredential(name: CredentialName) {
  const credential = process.env[name];
  if (!credential) {
    throw new Error(`Missing ${name}. Set it in .env before running penetration tests.`);
  }
  return credential;
}

async function signInAs(page: Page, role: 'user' | 'admin') {
  const email = role === 'admin' ? 'ADMIN_EMAIL' : 'USER_EMAIL';
  const password = role === 'admin' ? 'ADMIN_PASSWORD' : 'USER_PASSWORD';

  await page.goto(appUrl('/'));
  await page.getByRole('textbox', { name: 'University email' }).fill(getCredential(email));
  await page.getByRole('textbox', { name: 'Password' }).fill(getCredential(password));
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test('protected routes redirect unauthenticated visitors', async ({ page }) => {
  for (const route of ['/catalog', '/reservations', '/administration']) {
    await test.step(`Visit protected route ${route} without signing in`, async () => {
      await page.goto(appUrl(route));
      await expect(page).toHaveURL(appUrl('/'));
      await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    });
  }
});

test('regular users cannot access administration', async ({ page }) => {
  await test.step('Sign in as a regular user', async () => {
    await signInAs(page, 'user');
    await expect(page).toHaveURL(appUrl('/catalog'));
  });

  await test.step('Attempt to open the admin route', async () => {
    await page.goto(appUrl('/administration'));
    await expect(page).toHaveURL(appUrl('/catalog'));
    await expect(page.getByRole('heading', { name: 'Equipment management' })).toHaveCount(0);
  });
});

test('admins can access administration', async ({ page }) => {
  await test.step('Sign in as an admin', async () => {
    await signInAs(page, 'admin');
    await expect(page).toHaveURL(appUrl('/administration'));
  });

  await test.step('Verify the admin route and content are available', async () => {
    await page.goto(appUrl('/administration'));
    await expect(page).toHaveURL(appUrl('/administration'));
    await expect(page.getByRole('heading', { name: 'Equipment management' })).toBeVisible();
  });
});