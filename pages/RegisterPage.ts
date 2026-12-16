import { Page, Locator, expect } from '@playwright/test';

export type Occupation = 'Doctor' | 'Student' | 'Engineer' | 'Scientist';
export type Gender = 'Male' | 'Female';

export interface RegistrationData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  occupation?: Occupation;
  gender?: Gender;
  password?: string;
  confirmPassword?: string;
  acceptAge?: boolean;
}

export class RegisterPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneNumberInput: Locator;
  readonly occupationSelect: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly ageCheckbox: Locator;
  readonly registerButton: Locator;
  readonly loginHereLink: Locator;
  readonly successHeading: Locator;
  readonly successLoginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator('#firstName');
    this.lastNameInput = page.locator('#lastName');
    this.emailInput = page.locator('#userEmail');
    this.phoneNumberInput = page.locator('#userMobile');
    this.occupationSelect = page.locator('select');
    this.maleRadio = page.locator('input[type="radio"][value="Male"]');
    this.femaleRadio = page.locator('input[type="radio"][value="Female"]');
    this.passwordInput = page.locator('#userPassword');
    this.confirmPasswordInput = page.locator('#confirmPassword');
    this.ageCheckbox = page.locator('input[type="checkbox"]');
    this.registerButton = page.getByRole('button', { name: 'Register' });
    this.loginHereLink = page.getByText('Already have an account? Login here');
    this.successHeading = page.getByRole('heading', { name: 'Account Created Successfully' });
    this.successLoginButton = page.getByRole('button', { name: 'Login' });
  }

  async goto(): Promise<void> {
    await this.page.goto('https://rahulshettyacademy.com/client/#/auth/register');
  }

  async fillForm(data: RegistrationData): Promise<void> {
    if (data.firstName !== undefined) await this.firstNameInput.fill(data.firstName);
    if (data.lastName !== undefined) await this.lastNameInput.fill(data.lastName);
    if (data.email !== undefined) await this.emailInput.fill(data.email);
    if (data.phoneNumber !== undefined) await this.phoneNumberInput.fill(data.phoneNumber);
    if (data.occupation !== undefined) await this.occupationSelect.selectOption(data.occupation);
    if (data.gender === 'Male') await this.maleRadio.check();
    if (data.gender === 'Female') await this.femaleRadio.check();
    if (data.password !== undefined) await this.passwordInput.fill(data.password);
    if (data.confirmPassword !== undefined) await this.confirmPasswordInput.fill(data.confirmPassword);
    if (data.acceptAge) await this.ageCheckbox.check();
  }

  async submit(): Promise<void> {
    await this.registerButton.click();
  }

  /**
   * Validation messages only render after one submit attempt marks the Angular
   * reactive form "touched"; before that, typing/blurring shows nothing at all.
   * Call this first in any test asserting inline errors on an otherwise-empty form.
   */
  async touchFormViaEmptySubmit(): Promise<void> {
    await this.submit();
  }

  async register(data: RegistrationData): Promise<void> {
    await this.fillForm(data);
    await this.submit();
  }

  /** Returns the first visible inline error message locator matching a text fragment. */
  inlineError(text: string): Locator {
    return this.page.getByText(text, { exact: false });
  }

  async expectSuccessScreen(): Promise<void> {
    await expect(this.successHeading).toBeVisible();
  }

  async goBackToRegisterFromSuccess(): Promise<void> {
    await this.successLoginButton.click();
    await this.page.getByText('Register', { exact: true }).first().click();
  }
}
