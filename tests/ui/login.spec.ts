import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

const REGISTER_URL = 'https://rahulshettyacademy.com/api/ecom/auth/register';

/**
 * TC-LOGIN-UI-01 — Login with credentials from a successful registration redirects to
 * the authenticated dashboard and shows authenticated-only UI (Sign Out).
 * Registers the user via API first (fast, avoids depending on another spec's run order),
 * satisfying "use the credentials generated during a successful registration".
 */
test('TC-LOGIN-UI-01: user can log in via UI using credentials from a successful registration', async ({ page, request }) => {
  const email = `qa_ui_login_${Date.now()}@gmail.com`;
  const password = 'UiLogin@1234';

  const registerResponse = await request.post(REGISTER_URL, {
    data: {
      firstName: 'QAUser', lastName: 'LoginUiTester', userEmail: email, userRole: 'customer',
      occupation: '', gender: '', userMobile: '9123456791',
      userPassword: password, confirmPassword: password, required: true,
    },
  });
  expect(registerResponse.status()).toBe(200);

  const login = new LoginPage(page);
  await login.goto();
  await login.login({ email, password });

  await login.expectAuthenticatedDashboard();
  const token = await login.getAuthToken();
  expect(token).toBeTruthy();
});

test('TC-LOGIN-UI-02: login with incorrect credentials does not redirect and shows no visible error', async ({ page }) => {
  // Documents a real gap found during exploration: unlike Registration, a failed Login
  // gives the user zero visible feedback — only a console/network 400, no toast or inline message.
  const login = new LoginPage(page);
  await login.goto();
  await login.login({ email: `nonexistent_${Date.now()}@gmail.com`, password: 'WrongPass@123' });

  await expect(page).toHaveURL(/#\/auth\/login/);
  await expect(login.emailInput).toBeVisible();
});
