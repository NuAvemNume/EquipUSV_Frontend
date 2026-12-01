import { type Page } from '@playwright/test';
import { expect, test as userTest } from './user_auth.js';

type AdminAuthFixtures = {
  adminPage: Page;
};

function getCredential(name: 'ADMIN_EMAIL' | 'ADMIN_PASSWORD') {
  const credential = process.env[name];
  if (!credential) {
    throw new Error(`Missing ${name}. Set it in .env before running authenticated tests.`);
  }
  return credential;
}

export const test = userTest.extend<AdminAuthFixtures>({
  adminPage: async ({ browser }, providePage) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    try {
      await page.goto('http://localhost:5173/');
      await page.getByRole('textbox', { name: 'University email' }).fill(getCredential('ADMIN_EMAIL'));
      await page.getByRole('textbox', { name: 'Password' }).fill(getCredential('ADMIN_PASSWORD'));
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL('http://localhost:5173/administration');
      await providePage(page);
    } finally {
      await context.close();
    }
  },
});

export { expect };
