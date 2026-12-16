# Registration — Test Cases

Based on exploration documented in `Application_Understanding.md`. Covers positive and negative scenarios for the Register page at `#/auth/register`.

---

### TC-REG-01
**Test Scenario:** Successful registration with all valid, unique mandatory data
**Description:** Verify a user can register when every mandatory field is valid and the optional fields (Occupation, Gender) are left unset.
**Preconditions:** None; app reachable at the Register URL.
**Test Steps:**
1. Navigate to `#/auth/register`.
2. Enter a valid First Name (3+ chars), Last Name, unique Email, 10-digit Phone Number.
3. Enter a Password and matching Confirm Password (8+ chars, at least one upper, one lower, one digit).
4. Tick "I am 18 year or Older".
5. Click Register.
**Expected Result:** Page shows "Account Created Successfully" heading and a Login button. No inline errors.
**Priority:** High

### TC-REG-02
**Test Scenario:** Submit completely empty form
**Description:** Verify inline validation appears for mandatory fields on an empty submit.
**Preconditions:** Fresh Register page load.
**Test Steps:**
1. Navigate to `#/auth/register`.
2. Click Register without filling anything.
**Expected Result:** Inline errors appear for First Name, Email, Phone Number, Password, Confirm Password, and the age checkbox. No inline error appears for Last Name (known gap).
**Priority:** High

### TC-REG-03
**Test Scenario:** First Name under minimum length
**Description:** Verify the 3-character minimum is enforced inline.
**Preconditions:** Form touched once (one prior submit attempt).
**Test Steps:**
1. Enter "Qa" (2 chars) into First Name.
**Expected Result:** "First Name must be 3 or more character long" shown inline.
**Priority:** Medium

### TC-REG-04
**Test Scenario:** Invalid email format
**Description:** Verify email format is validated inline.
**Test Steps:**
1. Enter "bad-email-format" into Email.
**Expected Result:** "Enter Valid Email" shown inline.
**Priority:** Medium

### TC-REG-05
**Test Scenario:** Phone number with non-numeric characters
**Description:** Verify numeric-only and length validation on Phone Number.
**Test Steps:**
1. Enter "abc123" into Phone Number.
**Expected Result:** Both "only numbers is allowed" and "Phone Number must be 10 digit" shown inline.
**Priority:** Medium

### TC-REG-06
**Test Scenario:** Phone number with separators (dashes)
**Description:** Verify a plausible but non-digit-only phone format (e.g. `123-456-7890`) is still rejected.
**Test Steps:**
1. Enter "123-456-7890" into Phone Number.
**Expected Result:** Same two inline errors as TC-REG-05.
**Priority:** Medium

### TC-REG-07
**Test Scenario:** Password and Confirm Password mismatch
**Description:** Verify live mismatch detection between the two password fields.
**Test Steps:**
1. Enter "Pass1" into Password, "Pass2" into Confirm Password.
**Expected Result:** "Password and Confirm Password must match with each other." shown inline.
**Priority:** High

### TC-REG-08
**Test Scenario:** Age checkbox left unticked
**Description:** Verify submission is blocked without the age confirmation.
**Test Steps:**
1. Fill all other fields validly, leave the checkbox unticked.
2. Click Register.
**Expected Result:** "Please check above checkbox" shown inline; no network request fires.
**Priority:** High

### TC-REG-09
**Test Scenario:** Last Name omitted (server-only validation)
**Description:** Verify the backend rejects a missing Last Name even though no inline error exists for it.
**Test Steps:**
1. Fill every field validly except Last Name (leave blank).
2. Click Register.
**Expected Result:** HTTP 422 response, body `{"error":"Last Name is required!"}`. No inline DOM error is shown for this case.
**Priority:** High

### TC-REG-10
**Test Scenario:** Password under 8 characters (server-only validation)
**Description:** Verify the backend rejects a short password.
**Test Steps:**
1. Fill every field validly with a 5-character password/confirm password (e.g. "Pass1").
2. Click Register.
**Expected Result:** HTTP 422 response, body `{"error":"Password must be 8 Character Long!"}`.
**Priority:** High

### TC-REG-11
**Test Scenario:** Password 8+ chars but missing a lowercase letter (server-only validation)
**Description:** Verify the backend's upper/lower/digit complexity rule.
**Test Steps:**
1. Fill every field validly with password "ABCDEFGH1" (no lowercase) for both Password and Confirm Password.
2. Click Register.
**Expected Result:** HTTP 422 response, body `{"error":"Please enter 1 Special Character, 1 Capital 1, Numeric 1 Small"}`.
**Priority:** Medium

### TC-REG-12
**Test Scenario:** Duplicate email registration
**Description:** Verify the backend rejects re-registering an already-used email.
**Preconditions:** An account already exists for the email under test.
**Test Steps:**
1. Register successfully with a given email.
2. Navigate back to Register (via the success screen's Login button, then Register again) and submit the exact same email with any valid data.
**Expected Result:** HTTP 400 response, body `{"message":"User already exisits with this Email Id!"}`.
**Priority:** High

### TC-REG-13
**Test Scenario:** Optional fields (Occupation, Gender) left unset
**Description:** Verify registration succeeds without selecting Occupation or Gender.
**Test Steps:**
1. Fill all mandatory fields validly; leave Occupation on its placeholder and neither Gender radio selected.
2. Click Register.
**Expected Result:** Registration succeeds (same as TC-REG-01).
**Priority:** Low
