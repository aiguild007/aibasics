import { test, expect } from '@playwright/test';
import { RegisterPage } from '../../pages/RegisterPage';

/**
 * TC-REG-UI-01 — Register with valid, unique data succeeds through the UI.
 * See markdown/Registration_Test_Cases.md for the full test case design this implements.
 */
test('TC-REG-UI-01: user can register successfully through the UI with valid data', async ({ page }) => {
  const reg = new RegisterPage(page);
  const uniqueEmail = `qa_ui_reg_${Date.now()}@gmail.com`;

  await reg.goto();
  await reg.register({
    firstName: 'QAUser',
    lastName: 'Automation',
    email: uniqueEmail,
    phoneNumber: '9123456780',
    occupation: 'Student',
    gender: 'Female',
    password: 'UiReg@1234',
    confirmPassword: 'UiReg@1234',
    acceptAge: true,
  });

  await reg.expectSuccessScreen();
});
