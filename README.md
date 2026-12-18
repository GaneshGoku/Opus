# OpsDesk — Cloud Incident and Service Management Platform

**Detect. Track. Resolve.** · Ganesh Sonwane · Frigga Cloud Labs internship assessment

OpsDesk helps a single engineering team manage manually reported incidents. A report connects the affected service, current owner, priority and resolution history. When an incident reopens, the dashboard reflects the renewed work and the timeline keeps the previous fix.

[Run locally](#run-locally) · [Demo walkthrough](#demo-walkthrough) · [API](docs/api-documentation.md) · [Architecture](docs/architecture.md) · [Test results](docs/testing.md)

![OpsDesk dashboard showing 20 fictional reports, 8 active incidents and 2 critical active incidents](docs/screenshots/dashboard.jpg)

_Local production build using the fictional development dataset. The figures come from MongoDB._

## Features and functionality

### Problem and objectives

When incident reports are split between chats and spreadsheets, responders can miss who owns a critical problem or what the team tried last time. OpsDesk gives responders a searchable queue, explicit handoffs and a record of each decision. Managers can see workload and resolution time across services. Reporting starts with a person. OpsDesk has no access to cloud infrastructure.

| Workflow         | What the application does                                                                                                                                |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Triage           | Search by incident code or title. Combine status, severity, service, environment, category and assignee filters with server-side sorting and pagination. |
| Respond          | Assign a team member, start investigation, require a resolution summary and preserve each transition in the timeline.                                    |
| Review           | Compare seven or thirty days of new reports, inspect status and priority distributions, and follow links from the dashboard into filtered queues.        |
| Maintain records | Archive services and incidents without deleting their history. Detect stale edits and retain the draft for review.                                       |

### Screenshots

| [Incident queue](docs/screenshots/incidents.jpg)                                               | [Resolution and history](docs/screenshots/incident-history.jpg)                                                  |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| ![Search filters, priority badges and paginated incident list](docs/screenshots/incidents.jpg) | ![Resolved incident with timeline, resolution summary and admin controls](docs/screenshots/incident-history.jpg) |

[Sign in](docs/screenshots/login.jpg) · [Service catalog](docs/screenshots/services.jpg) · [Team assignments](docs/screenshots/team.jpg) · [Mobile report form](docs/screenshots/mobile-report.jpg)

## Run locally

Use Node.js 24 and npm 10. Development was verified on Windows with Node.js 24.17.0 and npm 10.7.0. Run commands from the repository root. A single npm lockfile covers both workspaces.

```sh
npm ci
npm run dev
```

Open [OpsDesk](http://127.0.0.1:5173/) and use **Create an account** to register a member. Use the exact host shown for browser origin and cookie checks. The [health endpoint](http://127.0.0.1:5173/api/v1/health) returns 200 once MongoDB is available.

**For a populated first run**, complete the demo setup below after `npm ci` and before `npm run dev`. An empty database has no services. Only administrators can add the first service.

No environment file or separate MongoDB installation is required for the default development path. The first install or launch can download a MongoDB binary (about 882 MB on the tested Windows system). Allow internet access and sufficient disk space. The local launcher starts a real MongoDB process on loopback and keeps data in the ignored `server/.local/mongo` directory. Use fictional data on a trusted machine. The database runs without authentication.

Stop the server with Ctrl+C before seeding. Restart it for backend changes. Vite reloads client changes. By default, restarting the API generates a fresh signing key and signs users out while retaining their accounts.

## Demo walkthrough

In a fresh PowerShell session, set temporary administrator credentials. Use an unused email and a development-only password of at least 10 characters and at most 72 UTF-8 bytes. The password prompt keeps the secret out of the command history.

```powershell
$env:NODE_ENV = 'development'
$env:ADMIN_EMAIL = Read-Host 'Local admin email'
$adminSecret = Read-Host 'Local admin password' -AsSecureString
try {
  $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $adminSecret).Password
  npm.cmd run seed
  if ($LASTEXITCODE -ne 0) { throw 'Seed failed. Check the database and existing records.' }
} finally {
  Remove-Item Env:ADMIN_PASSWORD, Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
  $adminSecret.Dispose()
}
npm.cmd run dev
```

The seed creates or verifies one administrator and adds three fictional members, five services, twenty incidents and their historical activities. The sample members have random undisclosed passwords. Register another member for a two-person demonstration. To create only the first administrator, substitute `npm.cmd run seed:admin` for the full seed command.

Both commands require development mode. They target the bundled database or a plain loopback MongoDB URI with an explicit port and the database name `opsdesk`. They never promote a member or reset existing data. The full seed requires matching credentials for an existing administrator and refuses conflicting demo emails or nonempty service, incident or activity collections. Check for partial data if a standalone seed is interrupted.

1. Sign in as the administrator. Check that the fresh dashboard shows 20 total, 8 active and 2 critical active reports.
2. Click **Investigating** and open **Delivery queue backing up**. Review its service, owner and activity history.
3. Select **Resolved**. Try an empty summary, then enter a meaningful fix. The active count falls by one.
4. Reopen the incident. Its current resolution clears, the prior summary stays in history and the active count returns to eight.
5. Open **Team** or **Services** to inspect workloads. Sign out and use a registered member account to compare permissions.

### Try the incident queue

Select **Unassigned** and **High** to find urgent reports without an owner. If the queue is empty, create a high-priority report without assigning it. Copy the filtered URL to reopen the same view while signed in. Assign the report as an administrator and refresh the filtered view. The report leaves that queue and remains available under **All assignees**. Use **Reset** to clear the filters.

### Permissions

| Action                                                                | Member                               | Administrator           |
| --------------------------------------------------------------------- | ------------------------------------ | ----------------------- |
| View the dashboard, active service catalog and non-archived incidents | Yes                                  | Yes                     |
| Report an incident and choose its initial priority                    | Yes                                  | Yes                     |
| Edit report details                                                   | Own open reports                     | Any non-archived report |
| Change status                                                         | Assigned reports within the workflow | Any valid transition    |
| Reopen a closed incident, reassign, change priority or archive        | No                                   | Yes                     |
| Manage services, inspect the team and read archived incidents by ID   | No                                   | Yes                     |

## Architecture and data

```mermaid
flowchart LR
  UI["React workspace"] --> Client["Axios and TanStack Query"]
  Client --> Proxy["Vite development proxy"]
  Proxy --> API["Express /api/v1"]
  API --> Rules["Validation, roles and services"]
  Rules --> Models["Mongoose"]
  Models --> DB[(MongoDB)]
```

The application uses JavaScript ES modules and a modular Express backend. React Router handles protected pages. React Hook Form and Zod validate inputs. Tailwind CSS, Lucide, Recharts and React Hot Toast provide presentation and feedback. Express verifies the signed session, retrieves the current user and enforces business rules before saving.

| Collection | Responsibility                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------- |
| Users      | Unique normalized email, bcrypt password hash, role and active flag                                 |
| Services   | Case-insensitively unique name, environment, optional owner and archive flag                        |
| Incidents  | Unique readable code, service, reporter, optional assignee, current state and resolution timestamps |
| Activities | Incident, actor, action, changes and time, written by the server                                    |

See the [architecture guide](docs/architecture.md) for relationships, request flow, lifecycle and transaction boundaries.

```text
client/src/     React routes, pages, components, authentication context and API access
server/src/     Configuration, routes, middleware, controllers, services, models and scripts
server/tests/   Isolated API, configuration, seed and transaction checks
shared/         Incident categories, priorities, environments and transitions
docs/           Specification, architecture, API, QA, activity records and screenshots
```

## Configuration and API

For an external database, copy [server/.env.example](server/.env.example) to `server/.env`. An existing file or a supplied `MONGODB_URI` disables automatic local database startup. Never commit credentials.

| Setting                            | Meaning                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`                      | Connection string including the database name                                                             |
| `JWT_SECRET` and `JWT_EXPIRES_IN`  | Use a randomly generated signing secret of at least 32 characters. Expiry defaults to 8h.                 |
| `PORT` and `CLIENT_ORIGIN`         | Keep port 5000 and http://127.0.0.1:5173 for the default Vite proxy. Production requires an HTTPS origin. |
| `NODE_ENV`                         | development, test or production                                                                           |
| `ADMIN_EMAIL` and `ADMIN_PASSWORD` | Temporary seed inputs only                                                                                |
| `VITE_API_URL`                     | Public client setting in [client/.env.example](client/.env.example), defaulting to /api/v1                |

All endpoints use the `/api/v1` prefix. The browser sends the session cookie automatically. When testing with Postman, keep cookies enabled and set the configured Origin header on writes.

| Resource       | Example requests                                               |
| -------------- | -------------------------------------------------------------- |
| Session        | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`        |
| Incident queue | `GET /incidents?priority=HIGH&page=1`, `POST /incidents`       |
| Lifecycle      | `PATCH /incidents/:id/status`, `GET /incidents/:id/activities` |
| Administration | `POST /services`, `GET /users/assignable`                      |
| Analytics      | `GET /dashboard/summary?days=30`                               |

Use the MongoDB ID for path parameters and the incident code for search. The [API reference](docs/api-documentation.md) covers payloads, permissions, errors and revision checks.

## Tests and commands

On 18 December 2026, **65 automated tests passed across 9 files**. The [queue regression checks](docs/testing.md#queue-regressions) cover assignment, search timing and recovery from a stale page. The [verification record](docs/testing.md) also documents 19 manual and integration checks. ESLint, the production client build and the clean-install check passed. Tests start their own temporary databases. They do not require the development server.

| Command                                | Purpose                                                |
| -------------------------------------- | ------------------------------------------------------ |
| `npm ci` or `npm run setup`            | Reinstall both workspaces from the lockfile            |
| `npm install`                          | Install or update dependencies when developing         |
| `npm run dev`                          | Start the client and API                               |
| `npm run seed:admin` or `npm run seed` | Bootstrap the administrator or populate the local demo |
| `npm run lint` and `npm run format`    | Run ESLint or apply Prettier                           |
| `npm test`                             | Run Vitest, Supertest and React Testing Library checks |
| `npm run build`                        | Generate client/dist                                   |

## Security and limitations

- Public registration creates members only. Express enforces permissions, restricts write origins, limits request size and rate-limits failed authentication attempts.
- Passwords use bcrypt. JWTs travel in HTTP-only SameSite=Lax cookies with Secure enabled in production. Logout clears the browser cookie. A copied token can remain valid until expiry.
- Replica sets support atomic incident and activity writes. The default standalone database can retain the incident if recording its history fails.
- This is a single-team assessment application with manual reporting. There is no automated monitoring, alert delivery, SLA enforcement or live event stream. Public deployment, HTTPS behavior and load capacity have not been verified.

Future work could add session revocation, notifications and indexed search for larger queues. These features are outside the current implementation.

## AI development experience

### Code0

I used CodeZero in VS Code with Codex as the provider. The [activity record and seven screenshot excerpts](docs/code0-experience.md) show the review, approved implementation and proposed tests. Codex subsequently implemented the search and pagination fixes and added four regression tests.

| Task                 | How CodeZero helped                                                                                           | Outcome                                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture review  | Traced incident creation from React to MongoDB and identified shared reference checks in the catalog service. | The review clarified where the API checks an active service and assignee. The service boundaries stayed unchanged.                                    |
| Database review      | Examined unique indexes and how archived services retain their names.                                         | The service name remains reserved after archival. Additional indexes were deferred pending query measurements.                                        |
| Unassigned incidents | Implemented the approved change to the React selector, Zod query schema and MongoDB filter.                   | Selecting **Unassigned** sends `assignedTo=unassigned`. An isolated database check confirmed it combines with priority and excludes archived reports. |
| Debugging            | Identified per-keystroke requests and empty results on outdated pages.                                        | Regression tests reproduced both issues. Search now waits 300 ms after typing stops, and the queue recovers the last available page.                  |
| Test planning        | Compared existing tests with the new filtering behavior.                                                      | The follow-up tests exercise empty results, sorting, pagination, filter reset and combined priority and assignment filters.                           |

### Other development assistance

Codex assisted with implementation, testing and documentation. The [development log](docs/development-log.md) records the changes and verification results.

**Author** · Ganesh Sonwane

[Project specification](docs/project-specification.md) · [Demo and interview guide](docs/interview-guide.md) · [Submission checklist](docs/submission-checklist.md)
