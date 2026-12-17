# Verification · 17 December 2026

Run `npm test` from the repository root. The latest run passed **57 tests in 9 files**. ESLint and the Vite production build also passed. npm reported zero vulnerabilities during the final dependency installation. No coverage percentage was measured.

- 10 configuration tests cover defaults, invalid settings and secret-safe errors.
- 7 HTTP foundation tests cover availability, database disconnection, request limits, origin checks and error responses.
- 16 authentication tests cover registration, authentication, password limits, cookies, role enforcement, deactivation and rate limits.
- 1 bootstrap test runs the administrator script against temporary MongoDB, rejects repeated execution and production mode, then verifies admin sign-in and team access. It also checks demo dataset totals and rejects repeat demo runs.
- 13 service and incident tests cover access, references, uniqueness, lifecycle, history, archive visibility, filtering, sorting, concurrency and pagination.
- 1 temporary replica-set test simulates an activity insertion failure and confirms that the incident change rolls back.
- 2 analytics tests verify authentication, date ranges, zero filling, archival, current resolutions and workload counts.
- 7 React Testing Library tests cover protected routing, API recovery, password confirmation, sign-in/sign-out, member creation of incidents, resolution validation and service permissions. These mock the HTTP client.

Database integration tests launch independent temporary MongoDB instances. Never substitute a production URI. The first run may need network access to download MongoDB. Browser checks below used the development server. A separate live proxy exercise used a generated account in a temporary database.

| ID  | Feature         | Preconditions               | Steps                                             | Expected                                    | Actual                                        | Status  | Notes                       |
| --- | --------------- | --------------------------- | ------------------------------------------------- | ------------------------------------------- | --------------------------------------------- | ------- | --------------------------- |
| 01  | Startup         | npm run dev                 | Open /                                            | Sign-in page                                | Rendered /login                               | Pass    | In-app browser              |
| 02  | Health          | Local MongoDB running       | GET /api/v1/health via 5173                       | Status ok                                   | Status ok                                     | Pass    | curl                        |
| 03  | Validation      | Registration open           | Submit empty form                                 | Field errors and focus                      | Name, email and password errors, name focused | Pass    | Browser                     |
| 04  | Responsive form | Registration errors visible | Compare viewport and document widths              | No horizontal overflow                      | Matched at 1280 and 360 CSS pixels            | Pass    | Browser                     |
| 05  | Cookies         | Isolated Vite and Express   | Register, read account, logout, read, login, read | 201, 200, 200, 401, 200, 200                | Matched                                       | Pass    | HTTP agent                  |
| 06  | Browser sign-in | Local test member           | Register, refresh, sign out and back in           | Account restored, then cleared and restored | —                                             | Pending | Full manual browser cycle   |
| 07  | Admin UI        | Development administrator   | Sign in and inspect team                          | Team visible only for admin                 | —                                             | Pending | API roles passed separately |

Clean setup, external MongoDB, deployment and remaining feature workflows have not been verified.

## Phase 4 manual checks

| ID  | Feature           | Preconditions                | Steps                                                        | Expected                              | Actual   | Status  | Notes                                  |
| --- | ----------------- | ---------------------------- | ------------------------------------------------------------ | ------------------------------------- | -------- | ------- | -------------------------------------- |
| 08  | Route protection  | Restarted development server | Request /services and /incidents through Vite without cookie | Both 401                              | Both 401 | Pass    | Health returned 200                    |
| 09  | Incident workflow | Admin and member sessions    | Follow API guide, inspect activities and reopen              | Audit retained and resolution cleared | —        | Pending | Covered by automated integration tests |

## Integrated workspace checks

These checks used a separate temporary database populated by npm run seed. No demonstration records were inserted in the persistent development database.

| ID  | Feature               | Preconditions     | Steps                                                                | Expected                                             | Actual    | Status  | Notes                            |
| --- | --------------------- | ----------------- | -------------------------------------------------------------------- | ---------------------------------------------------- | --------- | ------- | -------------------------------- |
| 10  | Dashboard             | Seeded admin      | Sign in and review totals                                            | 20 total, 8 active, 2 critical active, 12 resolved   | Matched   | Pass    | 7 and 30 day controls            |
| 11  | Incident creation     | Admin signed in   | Create a High Notifications report assigned to Maya Patel            | Staging auto-selected, Open status and history       | Matched   | Pass    | Real browser and database        |
| 12  | Lifecycle             | New report        | Investigate, submit blank summary, resolve with text, reopen, reload | Blank rejected, transition history and active status | Matched   | Pass    | Reload retained session          |
| 13  | Mobile filtering      | Reopened report   | Search title and filter Investigating                                | One matching row                                     | One match | Pass    | 360 CSS px available width       |
| 14  | Team and services     | Admin on mobile   | Open Team and Services, create Batch scheduler with owner            | Counts visible and service saved                     | Matched   | Pass    | No horizontal page overflow      |
| 15  | Dashboard refresh     | New report exists | Return to dashboard and sign out                                     | 21 total, 9 active, login redirect                   | Matched   | Pass    | Temporary session ended          |
| 16  | Editing and archiving | Test admin        | Edit and archive a service and incident using the browser            | Changes saved and archives excluded                  | Pending   | Pending | API tests cover backend behavior |
