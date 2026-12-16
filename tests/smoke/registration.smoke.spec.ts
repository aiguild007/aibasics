import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../pages/RegisterPage';

test.describe('Registration — Smoke', () => {
  test('S1: empty form submit shows inline errors (Last Name excepted)', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.submit();

    await expect(reg.inlineError('First Name must be 3 or more character long').or(reg.inlineError('required')).first()).toBeVisible();
    await expect(reg.inlineError('Please check above checkbox')).toBeVisible();
    // Finding #1: Last Name has no inline error on empty submit, unlike every other mandatory field.
    await expect(page.getByText('Last Name is required', { exact: false })).toHaveCount(0);
  });

  test('S2: happy path — valid data registers successfully', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `smoke_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.register({
      firstName: 'Smoke', lastName: 'Tester', email,
      phoneNumber: '9876543210', occupation: 'Student', gender: 'Male',
      password: 'Smoke1234', confirmPassword: 'Smoke1234', acceptAge: true,
    });
    await reg.expectSuccessScreen();
  });

  test('S3: duplicate email registration is rejected with HTTP 400', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `smokedup_${Date.now()}@gmail.com`;
    const payload = {
      firstName: 'Dup', lastName: 'User', email,
      phoneNumber: '9876500000', password: 'DupUser123', confirmPassword: 'DupUser123', acceptAge: true,
    };

    await reg.goto();
    await reg.register(payload);
    await reg.expectSuccessScreen();

    await reg.goBackToRegisterFromSuccess();
    const responsePromise = page.waitForResponse((r) => r.url().includes('/api/ecom/auth/register'));
    await reg.register(payload);
    const response = await responsePromise;
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toBe('User already exisits with this Email Id!');
  });
});
