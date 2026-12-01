import { test, expect } from '../fixtures/admin_auth.js';

test('admin can manage equipment and review reservations', async ({ adminPage }) => {
  const equipmentName = `E2E Admin Equipment ${Date.now()}`;
  const equipmentRow = adminPage.getByRole('row').filter({ hasText: equipmentName });

  await test.step('Sign in as admin and open inventory', async () => {
    await expect(adminPage).toHaveURL('http://localhost:5173/administration');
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
  });

  await test.step('Edit the equipment status and verify the update', async () => {
    await equipmentRow.getByRole('button', { name: 'Edit' }).click();
    await expect(adminPage.getByRole('heading', { name: 'Edit equipment unit' })).toBeVisible();
    await adminPage.getByLabel('Unit status').selectOption('BROKEN');
    await adminPage.getByRole('button', { name: 'Save unit' }).click();

    await expect(equipmentRow).toContainText('Broken');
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

  await test.step('Delete the test equipment and verify it is removed', async () => {
    await adminPage.getByRole('tab', { name: 'Equipment inventory' }).click();
    await equipmentRow.getByRole('button', { name: 'Delete' }).click();
    await expect(adminPage.getByRole('heading', { name: 'Delete equipment?' })).toBeVisible();
    await adminPage.getByRole('button', { name: 'Delete equipment' }).click();

    await expect(equipmentRow).toHaveCount(0);
  });

  await test.step('Sign out and return to the sign-in page', async () => {
    await adminPage.getByRole('button', { name: 'Sign out' }).click();
    await expect(adminPage).toHaveURL('http://localhost:5173/');
    await expect(adminPage.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });
});
