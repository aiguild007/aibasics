# Test Execution Report — Registration & Login (UI + API)

**Executed on:** 2026-12-16
**Mode:** headed, chromium, 1 worker
**Command:** `npx playwright test tests/ui/registration.spec.ts tests/api/registration.spec.ts tests/ui/login.spec.ts tests/api/login.spec.ts --headed --reporter=list`

---

## Run 1 — initial execution (6 of 8 failed)

| Test Case ID | Test Name | Status | Actual Result | Failure Reason |
|---|---|---|---|---|
| TC-REG-UI-01 | user can register successfully through the UI with valid data | **Failed** | Success heading never appeared; form stayed on Register with no visible inline error | Server returned HTTP 422, `{"error":"First Name must be 3 to 20 characters long!"}` |
| TC-REG-API-01 | registration API returns 200 and success message for valid data | **Failed** | `expect(response.status()).toBe(200)` → received 422 | Same root cause below |
| TC-REG-API-02 | a user registered via API can subsequently log in via API | **Failed** | Registration call itself returned 422, test aborted before reaching login | Same root cause |
| TC-REG-API-03 | duplicate email registration is rejected with HTTP 400 | **Failed** | First (supposedly successful) registration call returned 422 instead of 200 | Same root cause |
| TC-LOGIN-UI-01 | user can log in via UI using credentials from a successful registration | **Failed** | API-based registration setup step returned 422, test aborted before reaching Login UI | Same root cause |
| TC-LOGIN-API-01 | login API returns 200, a JWT token and userId for valid credentials | **Failed** | Registration setup step returned 422, test aborted before reaching Login | Same root cause |
| TC-LOGIN-UI-02 | login with incorrect credentials does not redirect and shows no visible error | Passed | — | — |
| TC-LOGIN-API-02 | login API rejects incorrect credentials with HTTP 400 | Passed | — | — |

**Root cause (investigated, not assumed):** all 6 failures traced to one test-data defect — every failing spec set `firstName: 'QA'` (2 characters). Reproduced independently outside Playwright with a raw `fetch` call against the real endpoint, which confirmed the exact server response:
```
422 {"success":false,"error":"First Name must be 3 to 20 characters long!"}
```
This also surfaced a previously undocumented detail: the server's real First Name rule has an upper bound (20 chars) that the client-side inline message ("must be 3 or more character long") never mentions — folded into Finding list below.

**Fix applied:** changed `firstName: 'QA'` → `firstName: 'QAUser'` in all four affected files (`tests/ui/registration.spec.ts`, `tests/api/registration.spec.ts`, `tests/ui/login.spec.ts`, `tests/api/login.spec.ts`).

---

## Run 2 — after fix (8 of 8 passed)

| Test Case ID | Test Name | Status | Actual Result |
|---|---|---|---|
| TC-LOGIN-API-01 | login API returns 200, a JWT token and userId for valid credentials | **Passed** | 200, valid 3-part JWT, `userId` present, JWT payload's `userEmail`/`userRole` match the registered user |
| TC-LOGIN-API-02 | login API rejects incorrect credentials with HTTP 400 | **Passed** | 400, `{"message":"Incorrect email or password."}` |
| TC-REG-API-01 | registration API returns 200 and success message for valid data | **Passed** | 200, `{"message":"Registered Successfully"}` |
| TC-REG-API-02 | a user registered via API can subsequently log in via API | **Passed** | Register → 200; Login with same credentials → 200, token + userId returned |
| TC-REG-API-03 | duplicate email registration is rejected with HTTP 400 | **Passed** | First call 200; second call with same email → 400, typo'd duplicate message |
| TC-LOGIN-UI-01 | user can log in via UI using credentials from a successful registration | **Passed** | Registered via API, logged in via UI, redirected to `#/dashboard/dash`, Sign Out visible, `localStorage.token` set |
| TC-LOGIN-UI-02 | login with incorrect credentials does not redirect and shows no visible error | **Passed** | Stayed on `#/auth/login`, no visible error shown (confirms the gap documented in Application_Understanding.md) |
| TC-REG-UI-01 | user can register successfully through the UI with valid data | **Passed** | "Account Created Successfully" heading shown |

**Result: 8/8 passed, 0 failures, 0 skipped.**

---

## Summary

- Total test cases executed: 8 (4 new UI/API specs across Registration and Login).
- Passed (final run): 8.
- Failed (final run): 0.
- Failed in the initial run: 6, all traced to the same single test-data defect (not an application bug) and fixed.
- No application defects were found in this phase beyond those already catalogued in `Application_Understanding.md` (Last Name server-only validation, password rules enforced server-side only, duplicate-email typo, and the silent/no-feedback failed-login UI gap).
- Outstanding issue: no independent MySQL-based validation of these live registrations was possible — the available local MySQL schema (`rahulshettyacademy`) is unrelated fixture data, not the live app's backend store (see Application_Understanding.md §3). Independent verification was instead done via the Login API accepting the same credentials, and via a second, separate confirmation path (REST API MCP) for the Register/Login endpoints outside of Playwright.
