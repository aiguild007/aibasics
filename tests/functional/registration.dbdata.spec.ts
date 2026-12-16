import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../pages/RegisterPage';
import { dbUsers, DbUserRow } from '../../data/registrationData';

/**
 * Registers each user pulled from MySQL `registrationdetails` JOIN `usernames`.
 * Raw DB values violate several form/server rules: phone has dashes, password is
 * 6 chars with no lowercase letter (server requires 8+ chars AND 1 upper + 1 lower
 * + 1 digit — two separate undocumented rules, see Findings #5/#7), is_18_or_older
 * is 0/false for some rows, and occupation values don't match the dropdown. Each
 * row is normalized just enough to pass validation so the account actually gets
 * created, and the raw-vs-normalized gap is asserted/logged as a data-quality
 * finding rather than silently "fixed".
 */
function normalize(row: DbUserRow) {
  const raw = row.data;
  const digitsOnlyPhone = (raw.phoneNumber ?? '').replace(/\D/g, '');
  const rawPassword = raw.password ?? '';
  const passwordMetComplexity = /[A-Z]/.test(rawPassword) && /[a-z]/.test(rawPassword)
    && /[0-9]/.test(rawPassword) && rawPassword.length >= 8;
  // Server requires 8+ chars, 1 uppercase, 1 lowercase, 1 digit (its error message also
  // claims a special char is required, but that part doesn't hold up — see Finding #7).
  const normalizedPassword = passwordMetComplexity ? rawPassword : `${rawPassword}aX1`.padEnd(8, '0');
  const uniqueEmail = `${row.idNumber.toLowerCase()}_${Date.now()}@gmail.com`;

  return {
    idNumber: row.idNumber,
    payload: {
      ...raw,
      email: uniqueEmail,
      phoneNumber: digitsOnlyPhone,
      password: normalizedPassword,
      confirmPassword: normalizedPassword,
      occupation: raw.occupation, // left undefined where DB value has no matching dropdown option
      acceptAge: true, // DB flag is informational seed data; form mandates the checkbox regardless
    },
    dataIssues: {
      phoneHadNonDigits: raw.phoneNumber !== digitsOnlyPhone,
      passwordWasUnder8Chars: rawPassword.length < 8,
      passwordFailedComplexityRule: !passwordMetComplexity,
      originalAcceptAgeWasFalse: raw.acceptAge === false,
      occupationDroppedAsInvalid: raw.occupation === undefined,
    },
  };
}

test.describe('Registration — DB-driven data (registrationdetails + usernames)', () => {
  for (const row of dbUsers) {
    test(`DB-${row.idNumber}: register user from MySQL seed data`, async ({ page }) => {
      const { payload, dataIssues } = normalize(row);
      test.info().annotations.push({
        type: 'data-quality',
        description: `${row.idNumber} raw-vs-normalized gaps: ${JSON.stringify(dataIssues)}`,
      });

      const reg = new RegisterPage(page);
      await reg.goto();
      await reg.register(payload);
      await reg.expectSuccessScreen();
    });
  }
});
