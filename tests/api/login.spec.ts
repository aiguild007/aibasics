import { test, expect } from '@playwright/test';

/**
 * TC-LOGIN-API-01 — Login via API with credentials from a successful registration succeeds.
 * Endpoint discovered via live network inspection (Playwright + REST API MCP), not guessed:
 *   POST https://rahulshettyacademy.com/api/ecom/auth/login
 *   Body:     { userEmail, userPassword }
 *   Success:  200 OK, { "token": "<JWT>", "userId": "<mongo ObjectId>", "message": "Login Successfully" }
 *   Failure:  400 Bad Request, { "message": "Incorrect email or password." }
 */

const REGISTER_URL = 'https://rahulshettyacademy.com/api/ecom/auth/register';
const LOGIN_URL = 'https://rahulshettyacademy.com/api/ecom/auth/login';

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let buffer = 0;
  let bits = 0;

  for (const character of base64) {
    const index = alphabet.indexOf(character);
    if (index === -1) continue;

    buffer = (buffer << 6) | index;
    bits += 6;

    if (bits >= 8) {
      bits -= 8;
      result += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }

  return decodeURIComponent(Array.from(result, character =>
    `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`,
  ).join(''));
}

test('TC-LOGIN-API-01: login API returns 200, a JWT token and userId for valid credentials', async ({ request }) => {
  const email = `qa_api_login_${Date.now()}@gmail.com`;
  const password = 'ApiLogin@1234';

  const registerResponse = await request.post(REGISTER_URL, {
    data: {
      firstName: 'QAUser', lastName: 'LoginApiTester', userEmail: email, userRole: 'customer',
      occupation: '', gender: '', userMobile: '9123456792',
      userPassword: password, confirmPassword: password, required: true,
    },
  });
  expect(registerResponse.status()).toBe(200);

  const response = await request.post(LOGIN_URL, { data: { userEmail: email, userPassword: password } });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.message).toBe('Login Successfully');
  expect(typeof body.token).toBe('string');
  expect(body.token.split('.').length).toBe(3); // JWT: header.payload.signature
  expect(typeof body.userId).toBe('string');
  expect(body.userId.length).toBeGreaterThan(0);

  const payload = JSON.parse(decodeBase64Url(body.token.split('.')[1]));
  expect(payload.userEmail).toBe(email);
  expect(payload.userRole).toBe('customer');
});

test('TC-LOGIN-API-02: login API rejects incorrect credentials with HTTP 400', async ({ request }) => {
  const response = await request.post(LOGIN_URL, {
    data: { userEmail: `nonexistent_${Date.now()}@gmail.com`, userPassword: 'WrongPass@123' },
  });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.message).toBe('Incorrect email or password.');
});
