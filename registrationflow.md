# Registration Functionality — Documentation & Test Automation Report

**Application under test:** Rahul Shetty Academy — "Let's Shop" Client App (Angular e-commerce practice site)
**URL (Login):** https://rahulshettyacademy.com/client/#/auth/login
**URL (Register):** https://rahulshettyacademy.com/client/#/auth/register
**API endpoint used by Register:** `POST https://rahulshettyacademy.com/api/ecom/auth/register`
**Automation stack:** Playwright + TypeScript, Page Object Model (`pages/RegisterPage.ts`)
**Data source:** MySQL `registrationdetails` JOIN `usernames` ON `id_number` (via MySQL MCP)
**Last updated:** 2026-12-16
**Maintainer:** QA (15+ yrs) — keep this file in sync with the suite under `tests/functional` and `tests/smoke` on every change to Registration.

---

## 1. How to reach the Register page

1. Open https://rahulshettyacademy.com/client/#/auth/login — lands on the **Log in** page by default.
2. Click the **"Register"** link (top-right of the hero banner) or the **"Don't have an account? Register here"** text under the login form.
3. Both routes navigate to `#/auth/register`, which renders the Register form described below.

No lead-capture gate or access-code step exists on this app — the Register page is reached directly.

---

## 2. Fields present on the Registration form

| # | Field (label) | Control | DOM id / value | HTML `required` attr | Inline validation present? | Notes |
|---|---|---|---|---|---|---|
| 1 | First Name | textbox | `#firstName` | No | **Yes** — "required" + "must be 3 or more character long" | Only renders after the form has been "touched" once (see below). |
| 2 | Last Name | textbox | `#lastName` | No | **No inline message at all** | Looks optional on screen, but see Finding #1 — it is actually mandatory, enforced only server-side. |
| 3 | Email | textbox | `#userEmail` (`type=email`) | No | **Yes** — "required" then "Enter Valid Email" if format is wrong | Real email-format check. |
| 4 | Phone Number | textbox | `#userMobile` | No | **Yes** — "required", "only numbers is allowed", "must be 10 digit" | Rejects separators like dashes (`123-456-7890`). |
| 5 | Occupation | `<select>` | CSS `select` | No | No validation message seen | Options: "Choose your occupation" (disabled placeholder), Doctor, Student, Engineer, Scientist. Confirmed optional. **See Finding #6 — selecting any option throws a JS error in the console.** |
| 6 | Gender | radio group | `input[type=radio][value=Male\|Female]` | No | No validation message seen | Confirmed optional. **See Finding #8 — both radios share one broken accessible name.** |
| 7 | Password | textbox | `#userPassword` (`type=password`) | No | **Yes, but only partially** — "required" shown inline; the 8-char minimum (Finding #2) and the upper/lower/digit complexity rule (Finding #7) are **not** shown inline, only returned by the backend. | Masked correctly on screen. |
| 8 | Confirm Password | textbox | `#confirmPassword` (`type=password`) | No | **Yes** — "required", and a live mismatch message once the form is touched. | Masked correctly. Its placeholder ("Confirm Passsword") is a substring of Password's placeholder ("Passsword") — don't locate either field by placeholder text, use the `id`. |
| 9 | "I am 18 year or Older" | checkbox | `input[type=checkbox]` | No | **Yes** — "*Please check above checkbox" if unticked | Must be checked to submit. |
| — | Register | `<button type="submit">`, id `login` | `#login` | — | — | Submits to the API endpoint above. The button's underlying `id` is literally `"login"`, left over from reused code — cosmetic, not a functional defect. |

**Key behavior:** inline error messages for every field render **only after the form has had one submit attempt** (Angular marks the reactive form `touched` only then). Typing or blurring before that first submit shows nothing. After that first touch, messages update live as you type. Any test asserting an inline error on an untouched form must click Register once first (see `RegisterPage.touchFormViaEmptySubmit()`).

---

## 3. Automated Test Suite

```
pages/RegisterPage.ts                             — Page Object Model for the Register page
data/registrationData.ts                          — DB-sourced fixture rows (registrationdetails + usernames)
tests/smoke/registration.smoke.spec.ts            — S1–S3, critical-path coverage
tests/functional/registration.functional.spec.ts  — F1–F11 (+F8b), full validation/API coverage
tests/functional/registration.dbdata.spec.ts      — registers the 5 DB-sourced users end-to-end
```

Run everything headed: `npm run test:headed`. Smoke only: `npm run test:smoke`. Functional only: `npm run test:functional`. HTML report: `npm run report`.

### Smoke tests (critical path)

| ID | Scenario | Assertion |
|---|---|---|
| S1 | Submit completely empty form | Inline errors appear for every mandatory field except Last Name |
| S2 | Valid data, all fields filled | Registration succeeds, success screen shown |
| S3 | Register twice with the same email | Second attempt rejected: HTTP 400, body `{"message":"User already exisits with this Email Id!"}` |

### Functional tests

| ID | Scenario | Finding covered |
|---|---|---|
| F1 | First Name < 3 chars | min-length inline error |
| F2 | Invalid email format | "Enter Valid Email" inline error |
| F3 | Non-numeric phone (`abc123`) | both phone inline errors |
| F4 | Phone with dashes (`123-456-7890`) | rejected client-side, same two errors as F3 |
| F5 | Password ≠ Confirm Password | live mismatch error |
| F6 | Age checkbox unticked | submit blocked, inline checkbox error |
| F7 | Last Name omitted | server 422, `error: "Last Name is required!"` — Finding #1 |
| F8 | Password 5 chars | server 422, `error: "Password must be 8 Character Long!"` — Finding #2 |
| F8b | Password 9 chars, no lowercase | server 422, `error: "Please enter 1 Special Character, 1 Capital 1, Numeric 1 Small"` even though no special char is actually required — Finding #7 |
| F9 | Valid data, Occupation and Gender left unset | registers successfully — confirms both are genuinely optional |
| F10 | Register, then `page.reload()` (true hard reload) | form resets to blank — corrects a previously retracted finding about reload persistence |
| F11 | Register, then register again with the same email | HTTP 400, typo'd message — Finding #4 |

### Latest run results

| Run (date) | DB data state | Result |
|---|---|---|
| 2026-12-16 (original seed) | phone had dashes, 6-char passwords with no lowercase, invalid occupations, `is_18_or_older=0` on 2 rows | 20/20 passed **after** normalizing the fixture data in `data/registrationData.ts` (raw rows could not register as-is) |
| 2026-12-16 (DB updated by team) | phone is clean 10-digit, password `Testing@123` (12 chars, upper+lower+digit+special), occupation matches a dropdown option, `is_18_or_older=1` on all rows | **20/20 passed, 0 failures** — fixture updated to match, no normalization needed this time |

Full HTML report generated via `npx playwright test --reporter=html,list` and opened via `npx playwright show-report` (report lives in `playwright-report/`).

---

## 4. DB-driven registration (`registration.dbdata.spec.ts`)

Fetched via MySQL MCP: `SELECT r.*, u.email FROM registrationdetails r JOIN usernames u ON r.id_number = u.id_number`.

**Current DB snapshot (2026-12-16, post-update):**

| id_number | first/last | email | phone | password | occupation | gender | is_18_or_older | Result |
|---|---|---|---|---|---|---|---|---|
| User001SS | First Name | first@gmail.co.ss | 1111111111 | Testing@123 | Doctor | Male | 1 | ✅ Registered |
| User002SS | Second Name | second@gmail.co.ss | 2222222222 | Testing@123 | Engineer | Female | 1 | ✅ Registered |
| User003SS | Third Name | third@gmail.co.ss | 3333333333 | Testing@123 | Scientist | Male | 1 | ✅ Registered |
| User004SS | Fourth Name | fourth@gmail.co.ss | 4444444444 | Testing@123 | Student | Female | 1 | ✅ Registered |
| User005SS | Fifth Name | fifth@gmail.co.ss | 5555555555 | Testing@123 | Doctor | Male | 1 | ✅ Registered |

This data set is clean — every row satisfies phone format, password length/complexity, a matching occupation option, and a true `is_18_or_older` — so no normalization was needed; `data/registrationData.ts` maps it straight through. A timestamp suffix is still appended to each email at test time so re-runs don't collide with Finding #4's duplicate-email check.

**Earlier (now-superseded) seed data** used `User001`–`User005` with dashed phone numbers, 6-character passwords with no lowercase letter, occupations that didn't match any dropdown option (`Painter`, `Dancer`, `Actor`, `Saint`), and `is_18_or_older=0` on two rows. None of those rows could register without normalization — see Finding #2/#5/#7 below, which were discovered via that data set. Each test run logs the raw-vs-normalized gap per user as a Playwright annotation (`data-quality`) when normalization is in play.

---

## 5. Summary of Findings (Bugs / Gaps)

1. **Last Name is mandatory but has no client-side validation at all.** Every other required field shows a live inline error once the form is touched; Last Name does not, even though the backend rejects the request with `{"error":"Last Name is required!"}` (HTTP 422) if it's left blank.
2. **Password minimum length (8 characters) is enforced only server-side.** No inline hint anywhere on the form. Surfaces only via HTTP 422, `{"error":"Password must be 8 Character Long!"}`.
3. **Minor typo in a server-returned message.** The duplicate-email rejection is HTTP 400 with `{"message":"User already exisits with this Email Id!"}` ("exisits" should be "exists").
4. **Inconsistent API error-response shape.** HTTP 422 validation failures (missing Last Name, short password, password complexity) return the error text under `{"error": "..."}`, while the HTTP 400 duplicate-email rejection returns it under `{"message": "..."}`. Any API-level test or client integration must branch on status code to know which field to read.
5. **Occupation `<select>` throws an uncaught JS `TypeError` on every selection.** Confirmed via browser console with both a real Playwright `selectOption()` and manual interaction:
   ```
   ERROR TypeError: this.registerForm.value.occupation.setValue is not a function
       at t.changeOcp (193.e37189599749db7eb768.js:1:32924)
   ```
   The handler appears to call `.setValue()` on the form's plain `.value.occupation` (a string) instead of on the `FormControl` itself. It does **not** block form submission (registration still succeeds afterward), but it is a genuine unhandled exception on a normal user action.
6. **A second, undocumented password rule: must contain at least one uppercase, one lowercase, and one digit — separate from the 8-character minimum.** Confirmed via HTTP 422, `{"error":"Please enter 1 Special Character, 1 Capital 1, Numeric 1 Small"}`. The message **overstates the rule**: a password with upper/lower/digit but no special character still registers successfully, proving a special character is not actually enforced despite what the message claims.
7. **Both gender radio buttons resolve to one shared, incorrect accessible name.** Neither `<input type="radio">` is wrapped in a `<label>` or given an `aria-label`; a role-based locator (`getByRole('radio', { name: 'Male' })`) matches *both* inputs ("strict mode violation" in Playwright). An accessibility defect as well as an automation hazard — locate by `value` attribute instead (`input[type="radio"][value="Male"]`).
8. **Good practice observed, for contrast:** phone number format/length, password-confirmation match, and the age-checkbox are all validated live and inline once the form is touched — notably better than the separate Angular Practice ("ProtoCommerce") registration form tested earlier, which had no working validation at all.

---

## 6. Recommendations for anyone automating this form

- Don't assume "no inline error visible" means a field is optional — confirm against actual backend behavior (Last Name is the proof case). Only Occupation and Gender are genuinely optional, confirmed by successful submissions omitting both.
- The form must be **touched once (one submit click) before any inline validation message appears** — typing or blurring alone shows nothing. Call a helper like `touchFormViaEmptySubmit()` before asserting on inline errors.
- For Last Name and both password rules (length, complexity), there's no DOM-level inline error — assert on the **HTTP response status and body** (`page.waitForResponse(...)` + `response.json()`), and remember the field is `error` for 422s but `message` for the 400 duplicate case (Finding #4).
- Locate Password/Confirm Password by `#id`, not placeholder text — `getByPlaceholder('Passsword')` matches `"Confirm Passsword"` too (substring match) and throws a strict-mode violation.
- Locate the gender radios by `value` attribute (`input[type=radio][value=Male]`), not by accessible role name — both radios share one broken accessible name (Finding #7).
- Use `page.reload()`, never `page.goto()` to the same URL, to test real reload behavior — navigating to an identical URL is a no-op in Chromium/Playwright and won't actually re-bootstrap the SPA.
- Always navigate off the success screen via its "Login" button (or `page.goto()` to a *different* URL) before registering a second account in the same test — the success screen is genuine in-memory state until you actually navigate away.
- Minimum valid registration payload: First Name (3+ chars), Last Name (any non-empty value), valid email format, 10-digit numeric phone number (no separators), password 8+ chars with at least one uppercase, one lowercase and one digit (matching Confirm Password), and the age checkbox ticked. Occupation and Gender can be left unset.
- Treat any password or phone number pulled from a seed/fixture DB as untrusted input to this form until verified — don't assume DB test data is form-valid; normalize or re-check it against current rules on every data refresh (the DB has already changed state once during this project).
