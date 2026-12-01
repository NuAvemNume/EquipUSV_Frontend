import { expect, test as base, type Page } from '@playwright/test';

type UserAuthFixtures = {
  userPage: Page;
};

export function getCredential(name: 'USER_EMAIL' | 'USER_PASSWORD') {
  const credential = process.env[name];
  if (!credential) {
    throw new Error(`Missing ${name}. Set it in .env before running authenticated tests.`);
  }
  return credential;
}

export async function signInAsUser(page: Page) {
  await page.getByRole('textbox', { name: 'University email' }).fill(getCredential('USER_EMAIL'));
  await page.getByRole('textbox', { name: 'Password' }).fill(getCredential('USER_PASSWORD'));
  await page.getByRole('button', { name: 'Sign in' }).click();
}

export const test = base.extend<UserAuthFixtures>({
  userPage: async ({ page }, providePage) => {
    await page.goto('http://localhost:5173/');
    await signInAsUser(page);
    await expect(page).toHaveURL('http://localhost:5173/catalog');
    await providePage(page);
  },
});

export { expect };
