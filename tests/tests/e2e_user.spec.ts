import { test, expect } from '@playwright/test';
import { signInAsUser } from '../fixtures/user_auth.js';

test('User can reserve equipment and view the reservation', async ({ page }) => {
  const firstAvailableEquipmentCard = page
    .getByRole('article')
    .filter({ hasText: /[1-9]\d* available today/ })
    .first();
  let selectedEquipmentName = '';

  await test.step('Sign in and open the equipment catalog', async () => {
    await page.goto('/');
    await signInAsUser(page);
    await expect(page).toHaveURL('/catalog');
  });

  await test.step('Choose the first available equipment and reservation dates', async () => {
    await page.getByRole('complementary').getByText('Electronics').click();
    await page.getByRole('radio', { name: 'Electronics' }).check();
    await page.getByRole('radio', { name: 'Available' }).check();
    await expect(firstAvailableEquipmentCard).toBeVisible();
    selectedEquipmentName = await firstAvailableEquipmentCard.getByRole('heading', { level: 2 }).innerText();
    await firstAvailableEquipmentCard.getByRole('button').first().click();
    await page.getByRole('button', { name: 'Choose dates' }).click();

    await expect(page.getByRole('textbox', { name: 'Start date' })).toBeVisible();
    const confirmButton = page.getByRole('button', { name: 'Confirm reservation' });
    await expect(confirmButton).toBeDisabled();
    await page.getByRole('checkbox', { name: 'I have read and accept the GDPR agreement.' }).check();
    await expect(confirmButton).toBeEnabled();
  });

  await test.step('Confirm the reservation and verify it appears in Reservations', async () => {
    const reservationResponsePromise = page.waitForResponse((response) => (
      response.request().method() === 'POST' &&
      new URL(response.url()).pathname.endsWith('/reservations')
    ));
    await page.getByRole('button', { name: 'Confirm reservation' }).click();
    const reservationResponse = await reservationResponsePromise;
    expect(
      reservationResponse.ok(),
      `Reservation API returned HTTP ${reservationResponse.status()}.`,
    ).toBe(true);
    await expect(page).toHaveURL('/reservations');
    await expect(
      page.getByRole('article')
        .filter({ hasText: selectedEquipmentName })
        .filter({ hasText: 'CONFIRMED' })
        .first(),
    ).toBeVisible();
  });

  await test.step('Sign out and return to the sign-in page', async () => {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });
});
