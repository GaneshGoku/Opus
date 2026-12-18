# Verification

## Queue regressions

On 18 December 2026, lint and the production build succeeded and **65 tests passed in 9 files**. Run `npm test` at the root to reproduce the suite.

| Check             | Before                                                                    | Verified outcome                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Assignee selector | The accessible option label was lowercase.                                | Unassigned sends the lowercase query value. Reset clears it before a priority filter is applied.                                    |
| Rapid search      | Three rapid edits triggered intermediate queries.                         | Only the initial request and the completed search are observed.                                                                     |
| Stale page        | A simulated page two response with one available page hid a valid result. | The client requests the first page with both filters retained and shows the incident.                                               |
| Assignment API    | Previously checked with a temporary script.                               | An authenticated member can page through sorted unassigned records, combine priority, select an owner and get a valid empty result. |

The three client tests use mocked HTTP responses. The API test uses a temporary MongoDB instance. The stale page scenario simulates the response after removal. A live two-browser archive was not repeated.

## Baseline · 17 December 2026

## Local demo data check

The local workspace initially contained one member and no services, incidents or activities. The empty chart matched the database. The development seed added an administrator, three fictional members, five services and twenty incidents. Administrator login and the team request both returned HTTP 200. The team response still included Test Operator.

The 30-day dashboard summary returned HTTP 200 with four open, four investigating, seven resolved and five closed reports. The dashboard groups resolved and closed reports together, so the cards showed eight active and twelve resolved. Two critical incidents were active. These figures describe the initial sample data and change as reports are edited.

## Automated and manual checks

Run `npm test` from the repository root. The baseline run passed **61 tests in 9 files**. ESLint and the Vite production build also passed. npm reported zero vulnerabilities during the final dependency installation. No coverage percentage was measured.

- 10 configuration tests cover defaults, invalid settings and secret-safe errors.
- 7 HTTP foundation tests cover availability, database disconnection, request limits, origin checks and error responses.
- 16 authentication tests cover registration, authentication, password limits, cookies, role enforcement, deactivation and rate limits.
- 1 bootstrap test runs the administrator script against temporary MongoDB, rejects repeated execution and production mode, then verifies admin sign-in and team access. It also checks demo dataset totals and rejects repeat demo runs.
- 15 service and incident tests cover access, references, uniqueness, lifecycle, history, archive visibility, filtering, sorting, concurrency, stale edits, revision validation and pagination.
- 1 temporary replica-set test simulates an activity insertion failure and confirms that the incident change rolls back.
- 2 analytics tests verify authentication, date ranges, zero filling, archival, current resolutions and workload counts.
- 9 client tests cover protected routing, API recovery, password confirmation, sign-in/sign-out, member creation of incidents, resolution validation, service permissions, cancellation of stale session responses and preservation of conflicting edits. These mock the HTTP client.

Database integration tests launch independent temporary MongoDB instances. Never substitute a production URI. The first run may need network access to download MongoDB. Browser checks below used the development server. A separate live proxy exercise used a generated account in a temporary database.

| ID  | Feature         | Preconditions               | Steps                                             | Expected                       | Actual                                        | Status | Notes                                                           |
| --- | --------------- | --------------------------- | ------------------------------------------------- | ------------------------------ | --------------------------------------------- | ------ | --------------------------------------------------------------- |
| 01  | Startup         | npm run dev                 | Open /                                            | Sign-in page                   | Rendered /login                               | Pass   | In-app browser                                                  |
| 02  | Health          | Local MongoDB running       | GET /api/v1/health via 5173                       | Status ok                      | Status ok                                     | Pass   | curl                                                            |
| 03  | Validation      | Registration open           | Submit empty form                                 | Field errors and focus         | Name, email and password errors, name focused | Pass   | Browser                                                         |
| 04  | Responsive form | Registration errors visible | Compare viewport and document widths              | No horizontal overflow         | Matched at 1280 and 360 CSS pixels            | Pass   | Browser                                                         |
| 05  | Cookies         | Isolated Vite and Express   | Register, read account, logout, read, login, read | 201, 200, 200, 401, 200, 200   | Matched                                       | Pass   | HTTP agent                                                      |
| 06  | Browser sign-in | Temporary member            | Register, refresh, sign out and sign back in      | Correct account and navigation | Matched                                       | Pass   | Phase 8 production preview                                      |
| 07  | Admin UI        | Admin and member accounts   | Compare navigation and team access                | Team only for admins           | Matched                                       | Pass   | Admin list inspected in Phase 7, both roles compared in Phase 8 |

External MongoDB, public deployment and high-load performance have not been verified.

## Phase 4 manual checks

| ID  | Feature           | Preconditions                | Steps                                                        | Expected                         | Actual   | Status | Notes                               |
| --- | ----------------- | ---------------------------- | ------------------------------------------------------------ | -------------------------------- | -------- | ------ | ----------------------------------- |
| 08  | Route protection  | Restarted development server | Request /services and /incidents through Vite without cookie | Both 401                         | Both 401 | Pass   | Health returned 200                 |
| 09  | Incident workflow | Admin and member sessions    | Assign as admin, resolve and reopen as member                | Summary retained only in history | Matched  | Pass   | Status and activity history checked |

## Integrated workspace checks

These checks used a separate temporary database populated by npm run seed. No demonstration records were inserted in the persistent development database.

| ID  | Feature               | Preconditions           | Steps                                                                         | Expected                                             | Actual    | Status | Notes                       |
| --- | --------------------- | ----------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------- | --------- | ------ | --------------------------- |
| 10  | Dashboard             | Seeded admin            | Sign in and review totals                                                     | 20 total, 8 active, 2 critical active, 12 resolved   | Matched   | Pass   | 7 and 30 day controls       |
| 11  | Incident creation     | Admin signed in         | Create a High Notifications report assigned to Maya Patel                     | Staging auto-selected, Open status and history       | Matched   | Pass   | Real browser and database   |
| 12  | Lifecycle             | New report              | Investigate, submit blank summary, resolve with text, reopen, reload          | Blank rejected, transition history and active status | Matched   | Pass   | Reload retained session     |
| 13  | Mobile filtering      | Reopened report         | Search title and filter Investigating                                         | One matching row                                     | One match | Pass   | 360 CSS px available width  |
| 14  | Team and services     | Admin on mobile         | Open Team and Services, create Batch scheduler with owner                     | Counts visible and service saved                     | Matched   | Pass   | No horizontal page overflow |
| 15  | Dashboard refresh     | New report exists       | Return to dashboard and sign out                                              | 21 total, 9 active, login redirect                   | Matched   | Pass   | Temporary session ended     |
| 16  | Editing and archiving | Temporary administrator | Edit service, cancel archive, confirm it, edit linked incident and archive it | Archives excluded and history retained               | Matched   | Pass   | Phase 8 production preview  |

## Phase 8 regression checks

The browser exercised the Vite production build on localhost port 5174 with a separate development API on port 5001 and disposable MongoDB data. This verifies local integration only. The temporary server was stopped after testing.

| ID  | Feature            | Preconditions                    | Steps                                                      | Expected                                            | Actual                                                                               | Status | Notes                                                                                                                              |
| --- | ------------------ | -------------------------------- | ---------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| 17  | Concurrent editing | Same incident open in two tabs   | Save the first title and submit another from the stale tab | Reject the stale save and preserve the second draft | First title kept, second draft remained visible with a review link and disabled save | Pass   | API tests verify 409 and history count                                                                                             |
| 18  | Archive visibility | Archived incident URL            | Open as member, then as administrator                      | Hidden from member and readable by admin            | Member saw not found, admin saw original creation, edit and archive entries          | Pass   | No permanent deletion                                                                                                              |
| 19  | Clean installation | Temporary copy of commit 6e8bcab | Run npm run setup, npm run build and npm audit             | Lockfile installs, build succeeds                   | Passed, zero known vulnerabilities reported                                          | Pass   | MongoDB binary postinstall skipped for this copy. The working project used the previously downloaded binary for integration tests. |

The security review covered cookie configuration, origin checks, role enforcement, input validation, password-hash exclusion, cache isolation, secret handling and dependency audit results. This was a scoped development review. The local database has no access controls beyond host binding. A copied JWT remains usable until expiration unless the user becomes inactive. Standalone database activity writes are not atomic. See architecture.md for details.

## Filter verification

On 18 December 2026 the release check passed lint, all 61 existing tests in nine files and the production build. A separate one-off check used the listing validator and query service against a temporary MongoDB database. Four fixtures included one archived report. With a page size of one, the totals were three visible reports, two unassigned, one unassigned with HIGH priority and one assigned to the selected user. The validator rejected an invalid assignee. The check omitted absent query keys and used distinct incident IDs. It did not exercise browser interactions or add tests to the suite.
