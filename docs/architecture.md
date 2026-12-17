# Architecture

```mermaid
flowchart LR
  React --> Axios --> Vite
  Vite --> Express
  Express --> Middleware --> Controllers --> Services --> Mongoose --> MongoDB
```

The Vite proxy is for development. Express validates the origin, limits JSON bodies, parses cookies and dispatches routes. Authentication controllers issue responses and the user service handles password checks and database operations. Errors flow through one handler. The app factory is separate from startup so tests can exercise routes without binding the development port.

## Startup and storage

Startup validates configuration with Zod, connects via Mongoose and waits for all four models to initialize their indexes before accepting requests. Health checks ping the database. The local launcher uses a real loopback MongoDB process with a persistent project directory. Tests allocate temporary databases independently of application credentials.

## Resolving an incident

The signed-in user submits a resolution from an investigating report. The server derives the actor and timestamp. Failed checks stop the request before a write.

```mermaid
sequenceDiagram
    participant UI as React form
    participant API as Express API
    participant Rules as Incident service
    participant DB as MongoDB
    UI->>API: PATCH status with summary, cookie and revision
    API->>DB: Load current user after token verification
    DB-->>API: Role and account state
    API->>Rules: Validated input and actor
    Rules->>DB: Read non-archived incident
    DB-->>Rules: Current revision, status and assignee
    alt Stale revision
        Rules-->>API: Conflict
        API-->>UI: 409, reload current report
    else Assignee or admin and valid transition
        Rules->>DB: Save resolution and append activity
        DB-->>Rules: Writes acknowledged
        Rules-->>API: Updated incident
        API-->>UI: 200, refresh affected queries
    else Forbidden or invalid transition
        Rules-->>API: Reject change
        API-->>UI: 403 or 409
    end
```

The diagram covers the service branch after request validation. Missing credentials return 401. A missing or blank resolution summary returns 400. The client keeps a stale draft in the report editor. The status form refreshes its options if the current status changes.

## Authentication

Registration only accepts name, email and password. A unique normalized email index handles racing registrations. Password hashes are excluded from normal queries. An expiring signed JWT identifies a user by ID in an HTTP-only SameSite=Lax cookie scoped to /api/v1. Production cookies use Secure. Protected requests load current roles and active status from MongoDB. Logout clears the browser cookie without server-side revocation.

React Query fetches the current account. React Context shares the resulting user. Login and logout cancel outstanding session checks, replace cached identity and clear other queries. Operation cache keys include user ID and role, and changing either remounts the workspace. The team route and navigation item are restricted to administrators. A 401 from the session endpoint represents a guest, while an unavailable API offers a retry.

## Incident relationships and consistency

```mermaid
erDiagram
    USER ||--o{ INCIDENT : reports
    USER o|--o{ INCIDENT : handles
    USER o|--o{ SERVICE : owns
    SERVICE ||--o{ INCIDENT : has
    USER ||--o{ ACTIVITY : performs
    INCIDENT ||--o{ ACTIVITY : records
```

Each incident has one reporter and service, and at most one assignee. A service may have no owner. The separate activity collection lets the application retrieve history chronologically without loading it into the queue. The compound activity index orders events by incident, timestamp and document ID.

Users report and receive incidents. Each incident references a service. Activities reference an incident and actor. Archive flags preserve historical links. The server generates a random 64-bit incident code backed by a unique index. Mongoose optimistic concurrency checks the version on save. Competing writes based on the same version return 409 to the losing writer. The browser also sends the loaded record revision in X-Record-Version. The server compares it before applying edits or archives, protecting the interval between loading the form and submitting it. A stale incident form retains its draft and links to the latest report. Older API clients that omit this header only receive the database-level concurrency check.

Open incidents move to investigating, then resolved with a summary, then closed. Investigating may return to open. Resolved may return to investigating. Only admins may reopen closed incidents. Reopening clears current resolution data while preserving history.

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> INVESTIGATING
    INVESTIGATING --> OPEN
    INVESTIGATING --> RESOLVED : Summary required
    RESOLVED --> INVESTIGATING : Reopen
    RESOLVED --> CLOSED
    CLOSED --> OPEN : Administrator only
```

Archiving is independent of the lifecycle. It hides a report from ordinary queries and freezes further edits. The admin can still access the historical record by ID. See [the shared transition table](../shared/incidents.js) and [the server checks](../server/src/services/lifecycle.js).

On replica sets and sharded clusters the incident and its history share a transaction. The default local standalone database saves the incident first and writes history second. If the history write fails the API returns 500 with a warning that the change persisted. A process crash between writes can leave a gap. Refresh before retrying and use a replica set for atomic history. A service archive racing with incident creation can occur after the active-service check. Archiving keeps existing references intact.

Incident search escapes literal input and matches title or incident code case-insensitively. A strict query schema limits sorting and filtering. The database sorts before pagination with a secondary ID sort. Priority sorting uses a numeric severity rank. Literal substring search can scan many records, and concurrent changes can affect page totals between separate count and list queries.

## Workspace

The shared shell protects dashboard, incidents, services, team and account routes. Lazy route modules defer the chart bundle until needed. The mobile drawer closes on navigation, Escape or a switch to desktop. Search, ordering, filters and page number live in the incident URL. React Query cancels superseded requests and invalidates operation queries after successful writes. The refresh control fetches current data on demand. There is no live event stream.

The client and server import shared/incidents.js for enum values and transition choices. The server remains responsible for authorizing and validating every change. MongoDB facets compute summary totals, distributions and daily counts together. Separate group queries return counts by service and assignee without fetching all incidents in the browser.
