# Architecture

```mermaid
flowchart LR
  React --> Axios --> Vite
  Vite --> Express
  Express --> Middleware --> Controllers --> Services --> Mongoose --> MongoDB
```

The Vite proxy is for development. Express validates the origin, limits JSON bodies, parses cookies and dispatches routes. Authentication controllers issue responses and the user service handles password checks and database operations. Errors flow through one handler. The app factory is separate from startup so tests can exercise routes without binding the development port.

## Startup and storage

Startup validates configuration with Zod, connects via Mongoose and waits for the User index before accepting requests. Health checks ping the database. The local launcher uses a real loopback MongoDB process with a persistent project directory. Tests allocate temporary databases independently of application credentials.

## Authentication

Registration only accepts name, email and password. A unique normalized email index handles racing registrations. Password hashes are excluded from normal queries. An expiring signed JWT identifies a user by ID in an HTTP-only SameSite=Lax cookie scoped to /api/v1. Production cookies use Secure. Protected requests load current roles and active status from MongoDB. Logout clears the browser cookie without server-side revocation.

React Query fetches the current account. React Context shares the resulting user. Login and logout replace cached identity and clear other queries. The account page shows the team only to administrators. A 401 from the session endpoint represents a guest, while an unavailable API offers a retry.

## Planned incident relationships

Users report and receive incidents. Each incident references a service. Activities reference an incident and actor. Archive flags preserve historical links. Separate activity writes require a transaction or documented consistency handling.

Open incidents move to investigating, then resolved with a summary, then closed. Investigating may return to open. Resolved may return to investigating. Only admins may reopen closed incidents. Reopening clears current resolution data while preserving history.
