# 17 December 2026 — Phase 1

Initialized Git and npm workspaces in the empty Opus directory. Verified Node 24.17.0, npm 10.7.0 and Git 2.45.2. Chose IPv4 loopback consistently for local proxy and origin. Updated ESLint from deprecated v9 to v10. Deferred the MongoDB Memory Server binary download until database testing.

Registry DNS and loopback restrictions required reruns outside the sandbox. Formatting, lint, one API test, production build and development HTTP checks succeeded. Stopped both servers. MongoDB connectivity and Code0 installation remain unverified. Architecture review is reserved for Ganesh.

## Phase 2 — backend foundation

Added startup validation, MongoDB connectivity, shutdown handling, protected request parsing, origin checks and a database-backed health endpoint. The development launcher uses a persistent local MongoDB process if no environment is configured. MongoDB Memory Server downloaded the Windows binary and started successfully. Tests use fresh temporary databases. Passed 17 tests, lint and the client build. No schema review or other Code0 activity recorded.

## Phase 3 — authentication and authorization

Added the User model, strict registration/login validation, bcrypt hashing, expiring JWT cookies, account lookup, role checks, team reads and a development-only administrator bootstrap command. Passed 33 backend tests and ESLint. The user model remains available for genuine Code0 schema review. Selected incident tests remain reserved.

## Authentication interface and integration

Brought forward the login, registration and protected account screens to make authentication usable before incident development. Added the administrator team list inside the account screen. The dashboard remains pending. Restricted Vite filesystem access to the client and dependencies.

The first frontend test run exposed a missing @testing-library/dom dependency. Added it and verified all 38 tests across six files, lint and the production build. Checked guest routing, registration errors and responsive widths in the browser. A separate temporary Vite proxy and MongoDB test exercised session creation, logout and sign-in. No permanent test account was added to the development database.

Next checkpoint is the user's genuine Code0 architecture review. Keep the database schema review and a selected incident endpoint, refactoring and tests reserved. No Code0 usage has been claimed.

## Phase 4 — service and incident APIs

Added Service, Incident and Activity schemas, protected routes, strict input validation, lifecycle rules, assignments, per-field history, archiving, literal search and pagination. Chose to restrict member edits to their own OPEN reports and to reserve priority changes after creation for admins. Verified a competing update returns 409. Confirmed rollback on a temporary replica set. Documented standalone write limitations in architecture.md.

Fixed lint on a dynamic Supertest method call. The existing server returned 404 until restarted. After restart, health returned 200 and anonymous service and incident requests returned 401 through Vite. All 52 tests in eight files, lint and build passed. No service or incident screen is included in this backend milestone.

### Code0 work reserved for Ganesh

Review the architecture and the Service, Incident and Activity schemas with Code0. Check reference targets, uniqueness, lifecycle constraints and query indexes independently. For the incident API development activity, extend GET /api/v1/incidents to accept assignedTo=unassigned in addition to an ID. Work in server/src/validators/operations.js and server/src/services/incidentQueries.js. Keep invalid IDs rejected, authentication required, archived records hidden and pagination totals consistent. Verify a read leaves the database unchanged. Reserve the corresponding filter combination tests for Code0-assisted testing. Use the actual suggestions and results only in code0-experience.md. These tasks remain pending.

## Phase 5 — authenticated workspace

Added protected routes, navigation, mobile drawer, React Query hooks, shared controls, notifications and lazy loading. Shared domain constants now live in shared/incidents.js so transitions and form choices agree with the API. Moved the administrator team directory out of the account page.

## Phase 6 — management screens

Integrated the incident queue, forms, detail actions, activity history, service catalog and team directory. Added URL-based filtering, pagination and cross-links. Member tests check allowed payloads, form errors and hidden controls. Reserved Code0 activities remain unclaimed.

## Phase 7 — analytics and integration

Implemented the MongoDB dashboard aggregation, service and team counts, trend and distribution charts, recent reports and a guarded local demo seed. Verified the seed and browser workflow in a temporary database. Corrected a singular count label and axis contrast. A dev-server restart exposed a temporary proxy failure before MongoDB was ready, so the initial session check now retries transient server errors. The normal development server was restored without demo seeding. See testing.md for executed checks and pending manual cases. The next checkpoint is quality assurance and genuine Code0 documentation.

## Phase 8 — quality assurance

Reproduced an outdated service update and added two failing backend regression tests before implementing revision checks. Mongoose guards writes that overlap on the server. Added a separate browser revision header for forms opened before another save completed. Added named archive confirmation dialogs with Cancel first, scoped cached operation data by identity and role, and canceled stale session lookups. Two additional client tests cover conflicting drafts and late responses after logout.

The npm lockfile installed in a separate copy. npm audit reported no known vulnerabilities. The full suite passed 61 tests in nine files, ESLint and the production build passed, and the local production preview passed the remaining browser cases, including a two-tab conflict and a two-role workflow. Restored the standard development server. See testing.md for scope and limitations.

Code0 notes are awaiting the author's input. The work in this entry was done with Codex. Do not attribute it to Code0. Phase 9 still requires verified assessment evidence and submission preparation.

## Phase 9 — submission preparation

Captured seven JPEG screenshots from the built React client on a temporary localhost preview backed by a separate MongoDB database. The images show the application with fictional seed data. The temporary administrator signed out and the preview was stopped. These screenshots illustrate application behavior only.

Expanded the README with the problem, feature and permission tables, startup paths, screenshots, architecture, security tradeoffs and verification results. Added relationship, workflow and request diagrams, a Postman walkthrough, an interview rehearsal guide and an acceptance checklist. Updated Git exclusions for local source archives.

The local repository remains unpublished. No remote, live deployment, actual assessment submission or Code0 activity is claimed. The author's genuine Code0 record and independent rehearsal remain outstanding. See submission-checklist.md before sharing.

## 18 December 2026 — Assessment documentation review

Mapped the nine README requirements from the assessment email to repository sections. Documented the local demo seed and authenticated dashboard results. The public repository and 3–5 genuine Code0 examples remain pending. No application logic changed.

## 18 December 2026 — Public repository and assignment filter

Confirmed the [public GitHub repository](https://github.com/GaneshGoku/Opus) and reviewed the OpsDesk CodeZero session. The approved filter changed the UI, query validation and MongoDB matching. The debugging and test proposals remain open. Release checks passed, including the separate query exercise described in [testing](testing.md#filter-verification). Local extension metadata stays outside Git. Repository publication and sending the assessment email are separate steps.

## 18 December 2026 — Follow-up on the CodeZero review

Linked seven author-supplied screenshot excerpts to the [activity record](code0-experience.md). CodeZero supplied the debugging findings and test plan. Codex added regression tests and fixed the selector label, request timing and out-of-range page handling. The three new client checks failed before the fixes. The final suite passed 65 tests in nine files, including the new MongoDB integration case. Lint and the production build passed. No database migration or new dependency was required.
