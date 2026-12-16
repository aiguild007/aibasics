import { Page, Locator, expect } from '@playwright/test';

export interface LoginData {
  email: string;
  password: string;
}

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly registerHereLink: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#userEmail');
    this.passwordInput = page.locator('#userPassword');
    this.loginButton = page.locator('#login');
    this.forgotPasswordLink = page.getByText('Forgot password?');
    this.registerHereLink = page.getByText("Don't have an account? Register here");
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' });
  }

  async goto(): Promise<void> {
    await this.page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  }

  async fillForm(data: Partial<LoginData>): Promise<void> {
    if (data.email !== undefined) await this.emailInput.fill(data.email);
    if (data.password !== undefined) await this.passwordInput.fill(data.password);
  }

  async submit(): Promise<void> {
    await this.loginButton.click();
  }

  async login(data: LoginData): Promise<void> {
    await this.fillForm(data);
    await this.submit();
  }

  /** Validation messages only render after one submit attempt touches the form (same behavior as Register). */
  async touchFormViaEmptySubmit(): Promise<void> {
    await this.submit();
  }

  inlineError(text: string): Locator {
    return this.page.getByText(text, { exact: false });
  }

  async expectAuthenticatedDashboard(): Promise<void> {
    await expect(this.page).toHaveURL(/#\/dashboard\/dash/);
    await expect(this.signOutButton).toBeVisible();
  }

  async getAuthToken(): Promise<string | null> {
    return this.page.evaluate(() => localStorage.getItem('token'));
  }
}
