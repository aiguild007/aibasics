# Application Understanding — Registration & Login

**Application:** Rahul Shetty Academy — "Let's Shop" Client App (Angular SPA)
**Base URL:** https://rahulshettyacademy.com/client/#/
**Explored via:** Playwright MCP (live browser), REST API MCP (direct HTTP calls), browser console/network inspection
**Explored on:** 2026-12-16

This document records actual observed behavior only — nothing here is assumed or guessed. Every claim was verified by driving the real app or calling its real API.

---

## 1. Registration flow

**URL:** `#/auth/register`
**Reached via:** the "Register" link on the login page's hero banner, or "Don't have an account? Register here" under the login form.

### Fields

| Field | Control | DOM id | Mandatory? | Client-side validation |
|---|---|---|---|---|
| First Name | text | `#firstName` | Yes | "required", "must be 3 or more character long" |
| Last Name | text | `#lastName` | Yes (server-enforced only) | **None** — no inline message exists for this field at all |
| Email | text (`type=email`) | `#userEmail` | Yes | "required", "Enter Valid Email" |
| Phone Number | text | `#userMobile` | Yes | "required", "only numbers is allowed", "must be 10 digit" |
| Occupation | select | `select` | No | — (Doctor / Student / Engineer / Scientist, or left on placeholder) |
| Gender | radio | `input[value=Male\|Female]` | No | — |
| Password | password | `#userPassword` | Yes | "required" only — the 8-char minimum and an upper/lower/digit complexity rule exist but are enforced **server-side only** |
| Confirm Password | password | `#confirmPassword` | Yes | "required", live mismatch message |
| "I am 18 year or Older" | checkbox | first `input[type=checkbox]` | Yes | "Please check above checkbox" |

**Important timing behavior:** inline validation messages render only after the form has had **one submit attempt** (Angular marks the reactive form `touched` then). Typing or blurring beforehand shows nothing, even for clearly invalid input. After that first touch, messages update live.

### Positive scenario
Fill every mandatory field with valid values, tick the age checkbox, click Register → page replaces the form with an "Account Created Successfully" heading and a "Login" button. No redirect happens automatically.

### Negative scenarios observed
- Empty submit → inline errors for every mandatory field **except** Last Name.
- First Name < 3 chars → "First Name must be 3 or more character long".
- Invalid email format → "Enter Valid Email".
- Phone with non-digits or wrong length → "only numbers is allowed" / "must be 10 digit" (dashes like `123-456-7890` are rejected too).
- Password ≠ Confirm Password → live mismatch message.
- Age checkbox unticked → submit blocked with inline error.
- Last Name omitted (passes all client checks) → server responds **HTTP 422**, `{"error":"Last Name is required!"}`.
- Password under 8 chars → server responds **HTTP 422**, `{"error":"Password must be 8 Character Long!"}`.
- Password 8+ chars but missing a lowercase letter → server responds **HTTP 422**, `{"error":"Please enter 1 Special Character, 1 Capital 1, Numeric 1 Small"}` — though a special character is not actually required (a password with upper/lower/digit only still registers successfully).
- Registering with an email that already exists → **HTTP 400**, `{"message":"User already exisits with this Email Id!"}` (note: field is `message` here, not `error`; also note the typo "exisits").

### Register API (discovered via network inspection, confirmed independently via REST API MCP)

```
POST https://rahulshettyacademy.com/api/ecom/auth/register
Content-Type: application/json

Request body:
{
  "firstName": "...",
  "lastName": "...",
  "userEmail": "...",
  "userRole": "customer",
  "occupation": "" | "Doctor" | "Student" | "Engineer" | "Scientist",
  "gender": "" | "Male" | "Female",
  "userMobile": "<10 digits>",
  "userPassword": "...",
  "confirmPassword": "...",
  "required": true
}

Success response: 200 OK
{ "message": "Registered Successfully" }

Failure responses:
422 Unprocessable Entity  { "error": "<validation reason>" }
400 Bad Request           { "message": "User already exisits with this Email Id!" }
```

---

## 2. Login flow

**URL:** `#/auth/login`
**Reached via:** direct navigation, the "Login" button on the post-registration success screen, or the app's default landing route.

### Fields

| Field | Control | DOM id | Mandatory? | Client-side validation |
|---|---|---|---|---|
| Email | text (`type=email`) | `#userEmail` | Yes | "required" (only after one submit attempt touches the form) |
| Password | password | `#userPassword` | Yes | "required" (same touch-on-submit behavior) |

There is no "remember me" option and no social login.

### Positive scenario
Valid, previously-registered email + matching password → the app navigates to `#/dashboard/dash`. The authenticated layout shows a nav bar with HOME, ORDERS, Cart and a **Sign Out** button (absent when logged out). A JWT is written to `localStorage.token`; its payload carries `_id` (a MongoDB ObjectId), `userEmail`, `userMobile`, `userRole` ("customer"), `iat`, `exp`.

### Negative scenario — and a real gap
- Empty submit → inline "Email is required" / "Password is required" (same touch-on-submit rule as Registration).
- Wrong email/password combination → the API call returns **HTTP 400**, `{"message":"Incorrect email or password."}`, confirmed via both the browser console (`Failed to load resource: 400`) and network inspection. **However, the UI shows no visible error at all** — no toast, no inline message, nothing. The page just silently stays on the login form. This is a genuine usability gap: a user who mistypes their password gets zero feedback about why nothing happened.

### Login API (discovered via network inspection, confirmed independently via REST API MCP)

```
POST https://rahulshettyacademy.com/api/ecom/auth/login
Content-Type: application/json

Request body:
{ "userEmail": "...", "userPassword": "..." }

Success response: 200 OK
{ "token": "<JWT>", "userId": "<mongo ObjectId>", "message": "Login Successfully" }

Failure response: 400 Bad Request
{ "message": "Incorrect email or password." }
```

### Authentication behavior
- The JWT (`localStorage.token`) is the only session artifact — no HttpOnly cookie, no refresh-token mechanism observed.
- `userId` returned by Login matches the JWT's `_id` claim and is used immediately by the dashboard (e.g. `GET /api/ecom/user/get-cart-count/<userId>`).
- The registration flow never logs the user in automatically — Login is always a separate, explicit step even right after a successful registration.

---

## 3. Database note (read-only check performed)

A local MySQL instance (`rahulshettyacademy` schema, tables `customers`, `orders`, `registrationdetails`, `usernames`) is available via MySQL MCP, but it is a **separate local fixture dataset** used for data-driven test input — it does not store this live application's actual accounts. The live app's real backend stores users in what is evidently a MongoDB-style store (ObjectId `_id`/`userId` values seen in API responses and JWTs), which this environment has no direct read access to. Any "verify the registration independently" requirement here is satisfied by calling the real Login API with the same credentials (see Phase 4/6 tests) rather than by a DB query, since no accessible DB holds these live records.
