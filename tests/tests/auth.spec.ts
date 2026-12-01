import { test, expect } from '../fixtures/user_auth.js';

test.describe('Authentication', () => {

    test('TC-1 AUTH-01 — Login/Register with a valid institutional email', async ({ page }) => {
        await test.step('Navigate to the registration page', async () => {
            await page.goto('http://localhost:5173');
        });

        await test.step('Fill in the registration form with valid data', async () => {
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).fill('test@usv.ro');
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('12345678');
        });
        
        await test.step('Submit the registration form', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
        });

        await test.step('Verify the user is successfully logged in', async () => {
            await expect(page).toHaveURL('http://localhost:5173/catalog');
        });
    });

    test('TC-3 AUTH-03 — Validate required fields and input lengths', async ({ page }) => {
        await test.step('Navigate to the registration page', async () => {
            await page.goto('http://localhost:5173');
        });

        await test.step('Submit either form with required fields empty..', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page).toHaveURL('http://localhost:5173');
        });

        await test.step('In registration, enter a name shorter than 2 characters or a password shorter than 8 characters.', async () => {
            await page.getByRole('textbox', { name: 'University email' }).fill('a');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page).toHaveURL('http://localhost:5173');
        });

        await test.step('Enter a malformed email address and submit.', async () => {
            await page.getByRole('textbox', { name: 'University email' }).fill('anaaremere@user.com');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('1234567878');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByText('Request failed (403)').click();
            await expect(page).toHaveURL('http://localhost:5173');
        });
    });

    test('TC-4 AUTH-04 — Reject duplicate registration and invalid credentials', async ({ page }) => {
        await test.step('Attempt to register another account using the existing email.', async () => {
            await page.goto('http://localhost:5173/');
            await page.getByRole('button', { name: 'Create an account' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).fill('John');
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).fill('test@usv.ro');
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('87654321');
            await page.getByRole('button', { name: 'Create account' }).click();
            await page.getByText('Request failed (403)').click();
        });

        await test.step('Sign in using the existing email and an incorrect password', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'University email' }).fill('test@usv.ro');
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'Password' }).fill('87654321');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByText('Request failed (403)').click();
        });

        await test.step('Sign in with the correct credentials.', async () => {
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'University email' }).fill('test@usv.ro');
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'Password' }).fill('12345678');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page).toHaveURL('http://localhost:5173/catalog');
        });
    });

    test('TC-5 Restore a valid session after reload', async ({ userPage }) => {
        await userPage.reload();
        await userPage.getByRole('button', { name: 'Reservations', exact: true }).click();
    });
});  