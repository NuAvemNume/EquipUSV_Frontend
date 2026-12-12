import { test, expect } from '../fixtures/admin_auth.js';
import { getCredential, signInAsUser } from '../fixtures/user_auth.js';

test('admin can block deletion with history and mark the unit out of stock for users', async ({ adminPage, page, request }) => {
  const equipmentName = `E2E Admin Equipment ${Date.now()}`;
  const equipmentRow = adminPage.getByRole('row').filter({ hasText: equipmentName });
  const apiBaseUrl = (process.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api').replace(/\/$/, '');
  let equipmentId = '';
  let reservationId = '';
  let adminToken = '';

  await test.step('Sign in as admin and open inventory', async () => {
    await expect(adminPage).toHaveURL('/administration');
    await expect(adminPage.getByRole('heading', { name: 'Equipment management' })).toBeVisible();
    await expect(adminPage.getByRole('button', { name: 'Add equipment' })).toBeVisible();
  });

  await test.step('Add one equipment unit and verify it appears in inventory', async () => {
    await adminPage.getByRole('button', { name: 'Add equipment' }).click();
    await expect(adminPage.getByRole('heading', { name: 'Add equipment units' })).toBeVisible();
    await adminPage.getByRole('textbox', { name: 'Equipment name / model' }).fill(equipmentName);
    await adminPage.getByRole('spinbutton', { name: 'Number of units to add' }).fill('1');
    await adminPage.getByLabel('Category').selectOption('ELECTRONICS');
    await adminPage.getByRole('button', { name: 'Add units' }).click();

    await expect(equipmentRow).toHaveCount(1);
    await expect(equipmentRow).toContainText('Electronics');
    await expect(equipmentRow).toContainText('Available');
    equipmentId = (await equipmentRow.locator('td').nth(1).innerText()).trim();
  });

  await test.step('Create and return a reservation to give the unit borrow history', async () => {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) throw new Error('Missing ADMIN_EMAIL or ADMIN_PASSWORD for reservation history setup.');

    const [adminLoginResponse, userLoginResponse, agreementResponse] = await Promise.all([
      request.post(`${apiBaseUrl}/auth/login`, {
        data: { email: adminEmail, password: adminPassword },
      }),
      request.post(`${apiBaseUrl}/auth/login`, {
        data: { email: getCredential('USER_EMAIL'), password: getCredential('USER_PASSWORD') },
      }),
      request.get(`${apiBaseUrl}/gdpr/agreement`),
    ]);
    expect(adminLoginResponse.ok()).toBe(true);
    expect(userLoginResponse.ok()).toBe(true);
    expect(agreementResponse.ok()).toBe(true);
    const adminSession = await adminLoginResponse.json() as { token: string };
    const userSession = await userLoginResponse.json() as { token: string };
    const agreement = await agreementResponse.json() as { version: string };
    adminToken = adminSession.token;

    const start = new Date();
    start.setDate(start.getDate() + 2);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const toLocalDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const reservationResponse = await request.post(`${apiBaseUrl}/reservations`, {
      headers: { Authorization: `Bearer ${userSession.token}` },
      data: {
        startDate: `${toLocalDate(start)}T00:00:00`,
        endDate: `${toLocalDate(end)}T00:00:00`,
        equipmentId,
        gdprAccepted: true,
        gdprAgreementVersion: agreement.version,
      },
    });
    expect(reservationResponse.ok(), `Reservation creation returned HTTP ${reservationResponse.status()}.`).toBe(true);
    const reservation = await reservationResponse.json() as { id: string };
    reservationId = reservation.id;

    const returnResponse = await request.patch(
      `${apiBaseUrl}/reservations/${encodeURIComponent(reservationId)}/status?status=COMPLETED`,
      { headers: { Authorization: `Bearer ${adminToken}` } },
    );
    expect(returnResponse.ok(), `Returning the reservation returned HTTP ${returnResponse.status()}.`).toBe(true);
  });

  await test.step('Open reservations and returns', async () => {
    const reservationsTab = adminPage.getByRole('tab', { name: 'Reservations and returns' });
    await reservationsTab.click();
    await expect(reservationsTab).toHaveAttribute('aria-selected', 'true');
    await expect(adminPage.getByRole('heading', { name: 'Reservations and returns' })).toBeVisible();
    await expect(adminPage.getByRole('table')).toBeVisible();
    await expect(adminPage.getByRole('button', { name: /To be borrowed/ })).toBeVisible();
    await expect(adminPage.getByRole('button', { name: /Overdue/ })).toBeVisible();
    await expect(adminPage.getByRole('button', { name: 'History' })).toBeVisible();
  });

  await test.step('Show deletion guidance when reservation history prevents deleting the unit', async () => {
    await adminPage.getByRole('tab', { name: 'Equipment inventory' }).click();
    await equipmentRow.getByRole('button', { name: 'Delete' }).click();
    await expect(adminPage.getByRole('heading', { name: 'Delete equipment?' })).toBeVisible();
    await adminPage.getByRole('button', { name: 'Delete equipment' }).click();

    const deleteAlert = adminPage.getByRole('alert');
    await expect(deleteAlert).toContainText('Equipment cannot be deleted while reservation records reference it.');
    await expect(deleteAlert).toContainText(/Update the status to OUT OF STOCK/i);
    await adminPage.getByRole('button', { name: 'Cancel' }).click();
    await expect(equipmentRow).toHaveCount(1);
  });

  await test.step('Set the unit to OUT OF STOCK', async () => {
    await equipmentRow.getByRole('button', { name: 'Edit' }).click();
    await expect(adminPage.getByRole('heading', { name: 'Edit equipment unit' })).toBeVisible();
    await adminPage.getByLabel('Unit status').selectOption('OUT_OF_STOCK');
    await adminPage.getByRole('button', { name: 'Save unit' }).click();

    await expect(equipmentRow).toContainText('Out Of Stock');
  });

  await test.step('Show out-of-stock equipment last in the user catalog and disable its actions', async () => {
    await page.goto('/');
    await signInAsUser(page);
    await expect(page).toHaveURL('/catalog');

    const outOfStockCard = page.getByRole('article').filter({ hasText: equipmentName });
    await expect(outOfStockCard).toBeVisible();
    await expect(outOfStockCard.getByText('Out of stock', { exact: true })).toBeVisible();
    await expect(outOfStockCard.getByRole('button').nth(0)).toBeDisabled();
    await expect(outOfStockCard.getByRole('button').nth(1)).toBeDisabled();

    const cardTexts = await page.getByRole('article').allTextContents();
    const outOfStockIndex = cardTexts.findIndex((text) => text.includes(equipmentName));
    expect(outOfStockIndex).toBeGreaterThanOrEqual(0);
    for (const cardText of cardTexts.slice(outOfStockIndex)) {
      expect(cardText).toMatch(/out of stock/i);
    }
  });

  await test.step('Sign out and return to the sign-in page', async () => {
    await adminPage.getByRole('button', { name: 'Sign out' }).click();
    await expect(adminPage).toHaveURL('/');
    await expect(adminPage.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });
});
