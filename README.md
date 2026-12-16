# aibasics

This repo contains the basic concepts related to AI in terms of prompting, tokens and MCP.

## Playwright Automation — Rahul Shetty Academy "Let's Shop"

Playwright + TypeScript end-to-end (UI + API) test suite for the app at
https://rahulshettyacademy.com/client/#/auth/register, covering Registration and Login.

### Structure

| Path | Purpose |
|---|---|
| `pages/RegisterPage.ts`, `pages/LoginPage.ts` | Page Object Models |
| `data/registrationData.ts` | DB-driven + dynamic test data helpers |
| `tests/smoke/registration.smoke.spec.ts` | Smoke tests (S1-S3) |
| `tests/functional/registration.functional.spec.ts` | Functional edge-case tests (F1-F11) |
| `tests/functional/registration.dbdata.spec.ts` | Registers users fetched from MySQL seed data |
| `tests/ui/registration.spec.ts`, `tests/ui/login.spec.ts` | UI test cases (TC-REG-UI-*, TC-LOGIN-UI-*) |
| `tests/api/registration.spec.ts`, `tests/api/login.spec.ts` | API test cases (TC-REG-API-*, TC-LOGIN-API-*) |
| `markdown/Application_Understanding.md` | Register/Login flow + API contract documentation |
| `markdown/Registration_Test_Cases.md` | 13 written test cases (TC-REG-01..13) |
| `markdown/Test_Execution_Report.md` | Execution report incl. root-cause analysis of failures |
| `registrationflow.md` | Registration-flow knowledge base (fields, findings, recommendations) |
| `excelfiles/Test_Execution_Results.xlsx` | Test name / result / duration, exported after a run |
| `playwright.config.ts` | Playwright config (`testDir: ./tests`, chromium, html+list reporters) |

### Setup

```
npm install
```

### Run tests

```
npm test                 # all tests, headless
npm run test:headed      # all tests, headed
npm run test:smoke       # smoke suite only, headed
npm run test:functional  # functional suite only, headed
npm run report           # open the last HTML report
```

### Notes

- `.mcp.json` configures local MCP servers (Playwright, MySQL, REST API, Filesystem, Excel) used during
  exploration/authoring, not required to run the tests themselves.
- The local MySQL `rahulshettyacademy` schema is unrelated seed/fixture data, not the live app's real backend.
