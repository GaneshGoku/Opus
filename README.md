# OpsDesk — Cloud Incident and Service Management Platform

**Detect. Track. Resolve.**

Ganesh Sonwane · Frigga Cloud Labs internship assessment

OpsDesk is a single-team MERN project for tracking manually reported incidents, assigning responsibility and preserving resolution history. The responsive workspace includes a dashboard, searchable incident queue, report forms, service catalog, activity history and administrator team view. Counts and charts use MongoDB records. Reporting is manual. OpsDesk does not monitor infrastructure automatically.

## Run locally

Use Node.js 24 and npm 10. From the repository root run

```sh
npm install
npm run dev
```

Open [OpsDesk](http://127.0.0.1:5173/). Use this exact host for cookie and origin checks. Choose **Create an account**, enter a name, email and a unique development password (10 or more characters, at most 72 UTF-8 bytes). Registration signs you in as a member. Reload to check your session, sign out and sign back in.

No environment file is needed for the default development path. The first run of MongoDB Memory Server requires an internet connection and disk space for a real MongoDB binary (about 882 MB download on the tested Windows system). The development database persists in the ignored server/.local/mongo directory. It listens on a loopback port without database authentication. Use fictional data on a trusted machine. A fresh signing key is generated per launch, so restarting the API signs you out but keeps accounts.

Stop with Ctrl+C. Vite reloads client edits. Restart for server changes.

## Configured MongoDB

For a separately managed database, copy server/.env.example to server/.env and fill in a MongoDB connection string including the database name and a random JWT_SECRET of at least 32 characters. An existing server/.env or MONGODB_URI disables the automatic database launcher. JWT_EXPIRES_IN defaults to 8h. Keep PORT at 5000 for the current Vite proxy and CLIENT_ORIGIN at http://127.0.0.1:5173 locally. The production configuration requires an HTTPS origin. The API binds to loopback. No public deployment has been tested.

The client defaults to /api/v1. Only public settings belong in client/.env. Never commit local credentials.

## First administrator

Stop the development server before seeding its local data directory. Set NODE_ENV to development, ADMIN_EMAIL and ADMIN_PASSWORD in the process environment. For a separately configured local database these may instead be set temporarily in server/.env. Run `npm run seed:admin` once. Remove the administrator credentials from the environment after use and restart `npm run dev`. Sign in to see the team.

The command accepts only the bundled local database or a plain loopback MongoDB URI with explicit port and database name opsdesk. It refuses an existing administrator or duplicate email and does not promote members or reset data.

## Demo data and walkthrough

With the development server stopped, run `npm run seed` instead of `npm run seed:admin` to create the full demonstration. The same local-only restrictions apply. Supply a unique administrator email and a development password of 10 or more characters up to 72 UTF-8 bytes. Use a fresh PowerShell session for this example.

```powershell
$env:NODE_ENV = 'development'
$env:ADMIN_EMAIL = Read-Host 'Local admin email'
$adminSecret = Read-Host 'Local admin password' -AsSecureString
try {
  $env:ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $adminSecret).Password
  npm.cmd run seed
} finally {
  Remove-Item Env:ADMIN_PASSWORD, Env:ADMIN_EMAIL -ErrorAction SilentlyContinue
  $adminSecret.Dispose()
}
npm.cmd run dev
```

An existing active administrator can be reused with matching credentials. The seed refuses conflicting demo emails and nonempty service, incident or activity collections. It never deletes or resets data. Writes on standalone MongoDB are sequential, so check for partial data after an interruption. The three fictional members have random undisclosed passwords. Register a separate member to demonstrate member permissions.

1. Sign in as the administrator. The seeded dashboard starts with 20 incidents across five services, including eight active and two critical active reports.
2. Select a priority or status to filter the queue. Open a report to inspect its timeline.
3. Choose **New incident**, select a service, describe the problem and assign a team member.
4. Move the report to Investigating and then Resolved. Enter a summary, reopen the incident and inspect the history.
5. Review service counts and assigned workloads under Team. Sign out before switching accounts.

## Commands

| Command            | Purpose                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| npm install        | Install dependencies for both workspaces                                                            |
| npm run setup      | Run npm ci to replace installed dependencies from the lockfile                                      |
| npm run dev        | Start Vite and Express with local MongoDB or configured database                                    |
| npm run seed:admin | Bootstrap one development administrator                                                             |
| npm run seed       | Create a local demo with one administrator, three fictional members, five services and 20 incidents |
| npm run lint       | Run ESLint                                                                                          |
| npm run format     | Apply Prettier                                                                                      |
| npm test           | Run Vitest, Supertest and React Testing Library                                                     |
| npm run build      | Produce client/dist                                                                                 |

## Implementation

React, Tailwind CSS, React Router, React Hook Form, Zod, TanStack Query, Recharts and Axios run in client/. Express, Mongoose, bcryptjs and JWT run in server/. The server enforces roles for each request. The browser stores an HTTP-only session cookie. Logout clears the cookie. A copied token can remain valid until expiry. The API rate limiter is local to a single process.

[Project specification](docs/project-specification.md) · [Architecture](docs/architecture.md) · [API](docs/api-documentation.md) · [Test results](docs/testing.md) · [Development log](docs/development-log.md) · [Code0 activities pending](docs/code0-experience.md)
