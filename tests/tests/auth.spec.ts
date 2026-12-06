import { test, expect } from '../fixtures/admin_auth.js';
import { getCredential, signInAsUser } from '../fixtures/user_auth.js';

test.describe('Authentication', () => {

    test('TC-1 AUTH-01 — Login/Register with a valid institutional email', async ({ page }) => {
        await test.step('Navigate to the registration page', async () => {
            await page.goto('/');
        });

        await test.step('Fill in the registration form with valid data', async () => {
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).fill(getCredential('USER_EMAIL'));
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill(getCredential('USER_PASSWORD'));
        });
        
        await test.step('Submit the registration form', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
        });

        await test.step('Verify the user is successfully logged in', async () => {
            await expect(page).toHaveURL('/catalog');
        });
    });

    test('TC-2 AUTH-02 — Reject an ineligible registration email', async ({ page }) => {
        await test.step('Navigate to the registration page', async () => {
            await page.goto('/');
        });

        await test.step('Open registration and enter a valid name and password with an email from an unrelated domain', async () => {
            await page.getByRole('button', { name: 'Create an account' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).fill('user');
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).fill('user@gmail.com');
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('12345678');
        });

        await test.step('Submit the form. - An institutional email validation message appears and no account is created.', async () => {
            await page.getByRole('button', { name: 'Create account' }).click();
            await page.getByText('Use an institutional email').click();
            await expect(page).toHaveURL('/');
        });
    });

    test('TC-3 AUTH-03 — Validate required fields and input lengths', async ({ page }) => {
        await test.step('Navigate to the registration page', async () => {
            await page.goto('/');
        });

        await test.step('Submit either form with required fields empty..', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page).toHaveURL('/');
        });

        await test.step('In registration, enter a name shorter than 2 characters or a password shorter than 8 characters.', async () => {
            await page.getByRole('textbox', { name: 'University email' }).fill('a');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page).toHaveURL('/');
        });

        await test.step('Enter an unregistered email address and submit.', async () => {
            await page.getByRole('textbox', { name: 'University email' }).fill('anaaremere@user.com');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('1234567878');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
            await expect(page).toHaveURL('/');
        });
    });

    test('TC-4 AUTH-04 — Reject duplicate registration and invalid credentials', async ({ page }) => {
        await test.step('Attempt to register another account using the existing email.', async () => {
            await page.goto('/');
            await page.getByRole('button', { name: 'Create an account' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).click();
            await page.getByRole('textbox', { name: 'Full name' }).fill('John');
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).fill(getCredential('USER_EMAIL'));
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).fill('87654321');
            await page.getByRole('button', { name: 'Create account' }).click();
            await expect(page.getByRole('alert')).toHaveText('Email is already registered');
        });

        await test.step('Sign in using the existing email and an incorrect password', async () => {
            await page.getByRole('button', { name: 'Sign in' }).click();
            await page.getByRole('textbox', { name: 'University email' }).click();
            await page.getByRole('textbox', { name: 'University email' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'University email' }).fill(getCredential('USER_EMAIL'));
            await page.getByRole('textbox', { name: 'Password' }).click();
            await page.getByRole('textbox', { name: 'Password' }).press('ControlOrMeta+a');
            await page.getByRole('textbox', { name: 'Password' }).fill('87654321');
            await page.getByRole('button', { name: 'Sign in' }).click();
            await expect(page.getByRole('alert')).toHaveText('Invalid email or password');
        });

        await test.step('Sign in with the correct credentials.', async () => {
            await signInAsUser(page);
            await expect(page).toHaveURL('/catalog');
        });
    });

    test('TC-5 Restore a valid session after reload', async ({ userPage }) => {
        await userPage.reload();
        await userPage.getByRole('button', { name: 'Reservations', exact: true }).click();
    });

    test('TC-6 AUTH-06 — Sign out and protect authenticated pages', async ({ userPage }) => {
        await test.step('Select Sign out', async () => {
            await userPage.getByRole('button', { name: 'Sign out' }).click();
            await expect(userPage).toHaveURL('/');
            await expect(userPage.getByRole('button', { name: 'Sign in' })).toBeVisible();
        });

        await test.step('Navigate directly to /catalog or /reservations', async () => {
            await userPage.goto('/catalog');
            await expect(userPage).toHaveURL('/');
            await userPage.goto('/reservations');
            await expect(userPage).toHaveURL('/');
        });

        await test.step('Sign in again after being redirected from /catalog', async () => {
            await userPage.goto('/catalog');
            await expect(userPage).toHaveURL('/');
            await signInAsUser(userPage);
            await expect(userPage).toHaveURL('/catalog');
        });
    });

    test('TC-7 AUTH-07 — Restrict administration to admins', async ({ userPage, adminPage }) => {
        await test.step('Inspect the main navigation', async () => {
            await expect(userPage.getByRole('button', { name: 'Administration', exact: true })).toHaveCount(0);
        });

        await test.step('Navigate directly to /administration', async () => {
            await userPage.goto('/administration');
            await expect(userPage).toHaveURL('/catalog');
        });

        await test.step('Sign in as an admin and open /administration', async () => {
            await adminPage.goto('/administration');
            await expect(adminPage).toHaveURL('/administration');
        });
    });
});  
