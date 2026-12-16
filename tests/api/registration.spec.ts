import { test, expect } from '@playwright/test';

/**
 * TC-REG-API-01 — Register via API with valid, unique data succeeds.
 * Endpoint discovered via live network inspection (Playwright + REST API MCP), not guessed:
 *   POST https://rahulshettyacademy.com/api/ecom/auth/register
 *   Body:     { firstName, lastName, userEmail, userRole, occupation, gender, userMobile, userPassword, confirmPassword, required }
 *   Success:  200 OK, { "message": "Registered Successfully" }
 *   Failure:  422 Unprocessable Entity, { "error": "<reason>" } (e.g. missing last name, weak password)
 *             400 Bad Request, { "message": "User already exisits with this Email Id!" } (duplicate email)
 */

const REGISTER_URL = 'https://rahulshettyacademy.com/api/ecom/auth/register';
const LOGIN_URL = 'https://rahulshettyacademy.com/api/ecom/auth/login';

function buildPayload(email: string, password: string) {
  return {
    firstName: 'QAUser',
    lastName: 'ApiAutomation',
    userEmail: email,
    userRole: 'customer',
    occupation: '',
    gender: '',
    userMobile: '9123456790',
    userPassword: password,
    confirmPassword: password,
    required: true,
  };
}

test('TC-REG-API-01: registration API returns 200 and success message for valid data', async ({ request }) => {
  const email = `qa_api_reg_${Date.now()}@gmail.com`;
  const password = 'ApiReg@1234';

  const response = await request.post(REGISTER_URL, { data: buildPayload(email, password) });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.message).toBe('Registered Successfully');
});

test('TC-REG-API-02: a user registered via API can subsequently log in via API', async ({ request }) => {
  const email = `qa_api_reg_login_${Date.now()}@gmail.com`;
  const password = 'ApiRegLogin@1234';

  const registerResponse = await request.post(REGISTER_URL, { data: buildPayload(email, password) });
  expect(registerResponse.status()).toBe(200);

  const loginResponse = await request.post(LOGIN_URL, { data: { userEmail: email, userPassword: password } });
  expect(loginResponse.status()).toBe(200);
  const loginBody = await loginResponse.json();
  expect(loginBody.message).toBe('Login Successfully');
  expect(typeof loginBody.token).toBe('string');
  expect(loginBody.token.length).toBeGreaterThan(0);
  expect(typeof loginBody.userId).toBe('string');
});

test('TC-REG-API-03: duplicate email registration is rejected with HTTP 400', async ({ request }) => {
  const email = `qa_api_dup_${Date.now()}@gmail.com`;
  const password = 'ApiDup@1234';

  const first = await request.post(REGISTER_URL, { data: buildPayload(email, password) });
  expect(first.status()).toBe(200);

  const second = await request.post(REGISTER_URL, { data: buildPayload(email, password) });
  expect(second.status()).toBe(400);
  const body = await second.json();
  expect(body.message).toBe('User already exisits with this Email Id!');
});
