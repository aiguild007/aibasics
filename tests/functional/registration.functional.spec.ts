import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../pages/RegisterPage';

const validBase = {
  firstName: 'Func', lastName: 'Tester', phoneNumber: '9123456780',
  password: 'Func12345', confirmPassword: 'Func12345', acceptAge: true,
};

test.describe('Registration — Functional', () => {
  test('F1: First Name under 3 characters shows min-length error', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.touchFormViaEmptySubmit(); // errors only render after one submit attempt touches the form
    await reg.firstNameInput.fill('Qa');
    await expect(reg.inlineError('First Name must be 3 or more character long')).toBeVisible();
  });

  test('F2: Invalid email format shows format error', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.touchFormViaEmptySubmit();
    await reg.emailInput.fill('bad-email-format');
    await expect(reg.inlineError('Enter Valid Email')).toBeVisible();
  });

  test('F3: Non-numeric phone number shows both phone errors', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.touchFormViaEmptySubmit();
    await reg.phoneNumberInput.fill('abc123');
    await expect(reg.inlineError('only numbers is allowed')).toBeVisible();
    await expect(reg.inlineError('Phone Number must be 10 digit')).toBeVisible();
  });

  test('F4: Phone number with separators (e.g. dashes) is rejected client-side', async ({ page }) => {
    // Covers DB seed format "123-456-7890" — confirms it fails client validation, not just a display quirk.
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.touchFormViaEmptySubmit();
    await reg.phoneNumberInput.fill('123-456-7890');
    await expect(reg.inlineError('only numbers is allowed')).toBeVisible();
    await expect(reg.inlineError('Phone Number must be 10 digit')).toBeVisible();
  });

  test('F5: Password and Confirm Password mismatch is flagged live', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.touchFormViaEmptySubmit();
    await reg.passwordInput.fill('Pass1');
    await reg.confirmPasswordInput.fill('Pass2');
    await expect(reg.inlineError('Password and Confirm Password must match with each other.')).toBeVisible();
  });

  test('F6: Age checkbox unticked blocks submit with inline error', async ({ page }) => {
    const reg = new RegisterPage(page);
    await reg.goto();
    await reg.submit();
    await expect(reg.inlineError('Please check above checkbox')).toBeVisible();
  });

  test('F7 (Finding #1): Missing Last Name passes client checks but server rejects with 422', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `f7_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.fillForm({ ...validBase, lastName: undefined, email });
    const responsePromise = page.waitForResponse((r) => r.url().includes('/api/ecom/auth/register'));
    await reg.submit();
    const response = await responsePromise;
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.error).toBe('Last Name is required!'); // 422 responses use "error", not "message" (Finding #5)
  });

  test('F8 (Finding #2): Password under 8 characters passes client checks but server rejects with 422', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `f8_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.fillForm({ ...validBase, email, password: 'Pass1', confirmPassword: 'Pass1' });
    const responsePromise = page.waitForResponse((r) => r.url().includes('/api/ecom/auth/register'));
    await reg.submit();
    const response = await responsePromise;
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.error).toBe('Password must be 8 Character Long!'); // 422 responses use "error", not "message"
  });

  test('F8b (Finding #7): 8+ char password missing a lowercase letter is also rejected by server with 422', async ({ page }) => {
    // A second, separate undocumented password rule discovered during execution: the server
    // also requires at least 1 uppercase + 1 lowercase + 1 digit. Its error message additionally
    // claims a special character is required, but F9's password ("Func12345", no special char)
    // registers successfully — so the message overstates the real rule (a copy defect, like the
    // "exisits" typo in Finding #4).
    const reg = new RegisterPage(page);
    const email = `f8b_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.fillForm({ ...validBase, email, password: 'ABCDEFGH1', confirmPassword: 'ABCDEFGH1' });
    const responsePromise = page.waitForResponse((r) => r.url().includes('/api/ecom/auth/register'));
    await reg.submit();
    const response = await responsePromise;
    expect(response.status()).toBe(422);
    const body = await response.json();
    expect(body.error).toBe('Please enter 1 Special Character, 1 Capital 1, Numeric 1 Small');
  });

  test('F9: Valid registration with Occupation and Gender left unset succeeds', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `f9_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.register({ ...validBase, email });
    await reg.expectSuccessScreen();
  });

  test('F10 (Correction to prior Finding #3): A genuine hard reload resets to a blank form', async ({ page }) => {
    // A true browser reload tears down the SPA's in-memory state, so the success
    // screen (an in-memory flag, not persisted to storage) cannot survive it.
    // A prior manual pass mistook `page.goto()` to the *same* URL for a reload —
    // that call is a no-op navigation and never actually reloads the SPA, which is
    // why the success screen appeared to "persist". See Finding #6 in registrationflow.md.
    const reg = new RegisterPage(page);
    const email = `f10_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.register({ ...validBase, email, occupation: 'Doctor', gender: 'Female' });
    await reg.expectSuccessScreen();

    await page.reload();
    await expect(reg.successHeading).not.toBeVisible();
    await expect(reg.firstNameInput).toBeVisible();
  });

  test('F11 (Finding #4): Duplicate email rejected with HTTP 400 and typo message', async ({ page }) => {
    const reg = new RegisterPage(page);
    const email = `f11_${Date.now()}@gmail.com`;
    await reg.goto();
    await reg.register({ ...validBase, email });
    await reg.expectSuccessScreen();

    await reg.goBackToRegisterFromSuccess();
    const responsePromise = page.waitForResponse((r) => r.url().includes('/api/ecom/auth/register'));
    await reg.register({ ...validBase, email });
    const response = await responsePromise;
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.message).toBe('User already exisits with this Email Id!');
  });
});
