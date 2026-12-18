# OpsDesk API

Base path `/api/v1`. Requests that change state require the configured Origin header, including from Postman. Use application/json for request bodies. The browser sends credentials through the Vite proxy. Registration and login set an HTTP-only opsdesk_session cookie.

| Method | Path              | Access    | Body                  | Success                                           | Errors                                            |
| ------ | ----------------- | --------- | --------------------- | ------------------------------------------------- | ------------------------------------------------- |
| GET    | /health           | Public    | None                  | 200 after database ping                           | 503 unavailable                                   |
| POST   | /auth/register    | Public    | name, email, password | 201 member and cookie                             | 400 invalid, 409 duplicate, 429 limited           |
| POST   | /auth/login       | Public    | email, password       | 200 user and cookie                               | 400 invalid, 401 invalid credentials, 429 limited |
| POST   | /auth/logout      | Public    | None                  | 200 clears cookie, null data                      | 403 origin                                        |
| GET    | /auth/me          | Signed in | None                  | 200 current user                                  | 401                                               |
| GET    | /users            | Admin     | None                  | 200 team with _id, name, email, role and isActive | 401, 403                                          |
| GET    | /users/assignable | Admin     | None                  | 200 active users with _id and name                | 401, 403                                          |
| GET    | /users/:id        | Admin     | None                  | 200 one team record                               | 400, 401, 403, 404                                |

All endpoints can return 403 for a disallowed origin, 413 for JSON above 64 KiB or 500 for unexpected errors. Registration and login share a limit of 15 failed attempts per IP in 15 minutes. Additional fields, including role, are rejected. Names are trimmed to 2–80 characters. Emails are trimmed and lowercased. Passwords require 10 or more characters and no more than 72 UTF-8 bytes.

### Example responses

```json
{ "success": true, "message": "Service available", "data": { "status": "ok" } }
```

```json
{
  "success": true,
  "message": "Current user",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Demo Member",
    "email": "member@example.test",
    "role": "MEMBER"
  }
}
```

```json
{ "success": false, "message": "Authentication required", "errors": [] }
```

Validation errors include field and message entries in errors. The dashboard summary and incident list supply the dashboard.

## Services and incidents

Use a signed-in cookie for all endpoints below. In Postman use the same host for login and subsequent requests, retain cookies and set Origin to http://127.0.0.1:5173 on writes. Replace `:id` with the MongoDB `_id` from an earlier response. Human-readable incidentId is searchable but is not a path parameter.

| Method | Path                      | Access                                | JSON body                                                                                       | Response                                         |
| ------ | ------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| GET    | /services                 | Signed in                             | None                                                                                            | 200 active services                              |
| POST   | /services                 | Admin                                 | name, environment, optional description and owner                                               | 201 created service                              |
| GET    | /services/:id             | Signed in                             | None                                                                                            | 200 active service                               |
| PATCH  | /services/:id             | Admin                                 | Subset of create fields                                                                         | 200 updated service                              |
| DELETE | /services/:id             | Admin                                 | None                                                                                            | 200 archived service                             |
| GET    | /incidents                | Signed in                             | None                                                                                            | 200 data array and pagination                    |
| POST   | /incidents                | Signed in                             | title, description, service, priority, category, environment and admin-only optional assignedTo | 201 open incident                                |
| GET    | /incidents/:id            | Signed in                             | None                                                                                            | 200 incident with service, reporter and assignee |
| PATCH  | /incidents/:id            | Admin or original reporter while open | Subset of title, description, service, category, environment                                    | 200 updated incident                             |
| PATCH  | /incidents/:id/status     | Admin or assignee                     | status, resolutionSummary only for RESOLVED                                                     | 200 updated incident                             |
| PATCH  | /incidents/:id/assign     | Admin                                 | assignedTo as active user ID or null                                                            | 200 updated incident                             |
| PATCH  | /incidents/:id/priority   | Admin                                 | priority                                                                                        | 200 updated incident                             |
| DELETE | /incidents/:id            | Admin                                 | None                                                                                            | 200 archived incident                            |
| GET    | /incidents/:id/activities | Signed in                             | None                                                                                            | 200 chronological events with actor names        |

A service name is unique ignoring case and extra spaces, including archived names. Owner accepts an active user ID or null. Archived services cannot receive new incidents. Only admins may read archived incidents and their history by ID. Archived incidents cannot be edited and never appear in normal lists.

### Example workflow

Create a service as an administrator.

```json
{ "name": "Authentication API", "environment": "PRODUCTION" }
```

Use its returned `data._id` in the service field of a report. The example below uses a fictional ID.

```json
{
  "title": "Sign-in latency spike",
  "description": "Sign-in requests exceed five seconds.",
  "service": "507f1f77bcf86cd799439011",
  "priority": "HIGH",
  "category": "APPLICATION",
  "environment": "PRODUCTION"
}
```

Assign an active member with the assign endpoint. As that assignee or an administrator, send `{"status":"INVESTIGATING"}` followed by `{"status":"RESOLVED","resolutionSummary":"Restored the previous deployment"}` to the status endpoint. RESOLVED may return to INVESTIGATING or advance to CLOSED. INVESTIGATING may also return to OPEN. Only administrators can reopen CLOSED to OPEN. The current resolution is cleared on reopening while the event retains the summary.

### Filters and response shape

`GET /api/v1/incidents?status=OPEN&priority=HIGH&page=1&limit=10`

`GET /api/v1/incidents?assignedTo=unassigned&priority=HIGH` returns non-archived high-priority reports without an owner. Omit `assignedTo` to include all owners. Assignment writes still use a user ID or JSON null.

Optional filters are status, priority, category, environment, service ID, assignedTo (user ID or `unassigned`) and search (literal substring of title or incidentId). Allowed sortBy fields are createdAt (default), updatedAt, incidentId, title, priority and status. sortOrder accepts asc or desc (default). Priority descending starts with CRITICAL. Page defaults to 1 and limit defaults to 10, maximum 100. The list omits description and resolutionSummary. Read the detail endpoint to obtain them.

Example empty response

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

Errors include 400 for invalid fields, filters, IDs, missing resolution summary or inactive references, 401 for absent sessions, 403 for forbidden operations, 404 for missing or hidden records, and 409 for duplicate names, invalid transitions, unchanged incident values or competing updates. See architecture.md for the standalone database history-write limitation.

## Dashboard and workload counts

GET /api/v1/dashboard/summary?days=7 requires an authenticated member or administrator and no request body. The optional days parameter accepts 7 or 30. Unknown parameters or unsupported ranges return 400. An expired session returns 401. HTTP 200 returns the following shape for an empty workspace.

```json
{
  "success": true,
  "message": "Incident summary",
  "data": {
    "total": 0,
    "active": 0,
    "critical": 0,
    "resolved": 0,
    "meanResolutionMs": null,
    "status": { "OPEN": 0, "INVESTIGATING": 0, "RESOLVED": 0, "CLOSED": 0 },
    "priority": { "LOW": 0, "MEDIUM": 0, "HIGH": 0, "CRITICAL": 0 },
    "trend": [
      { "date": "2026-12-11", "count": 0 },
      { "date": "2026-12-12", "count": 0 },
      { "date": "2026-12-13", "count": 0 },
      { "date": "2026-12-14", "count": 0 },
      { "date": "2026-12-15", "count": 0 },
      { "date": "2026-12-16", "count": 0 },
      { "date": "2026-12-17", "count": 0 }
    ]
  }
}
```

Only the daily creation trend uses the date range. It ends on the current UTC day. All totals exclude archives. Active includes OPEN and INVESTIGATING. Critical counts only active CRITICAL reports. Resolved includes RESOLVED and CLOSED. Mean resolution is the average difference in milliseconds between creation and the current resolution for resolved or closed incidents. Reopening removes a report from this average until resolved again. A null mean displays as N/A. GET /api/v1/incidents?limit=5 supplies the most recent reports.

GET /api/v1/services and administrator-only GET /api/v1/users add incidentCount and activeIncidentCount per service and assignee respectively. The assignable user endpoint continues to expose only names and IDs.

### Editing a specific revision

Service list and detail responses and individual incident reads include the numeric Mongoose revision `__v`. For PATCH and DELETE, send that original value in the optional `X-Record-Version` header, including zero. For example, when the loaded incident has `"__v": 0`, send `X-Record-Version: 0`. Do not add a revision to the JSON body. A malformed header returns 400. A stale version returns 409 and leaves the current record unchanged. Read the current record and reconcile differences before resubmitting. The web client sends the header automatically. Clients that omit it cannot detect changes that completed before their request.

## Postman walkthrough

Use a fresh local demo and one cookie jar. Set `base` to `http://127.0.0.1:5173/api/v1`. Set `Origin` to `http://127.0.0.1:5173` on writes and `Content-Type` to `application/json` for JSON bodies. Keep login values local. The following names refer to Postman variables.

| Step | Request                                                     | Input and expected result                                                                                                     |
| ---- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1    | `GET {{base}}/health`                                       | Expect 200 and `data.status` equal to `ok`.                                                                                   |
| 2    | `POST {{base}}/auth/login`                                  | Send the local administrator's email and password in the body. Expect 200 and a session cookie.                               |
| 3    | `GET {{base}}/services` and `GET {{base}}/users/assignable` | Save an active service ID as `serviceId` and an active user ID as `userId`.                                                   |
| 4    | `POST {{base}}/incidents`                                   | Use the report body above with `"service":"{{serviceId}}"`. Expect 201 and store the returned `data._id` as `id`.             |
| 5    | `PATCH {{base}}/incidents/{{id}}/assign`                    | Send `{"assignedTo":"{{userId}}"}`. Expect 200.                                                                               |
| 6    | `PATCH {{base}}/incidents/{{id}}/status`                    | Send `{"status":"INVESTIGATING"}`, then try `{"status":"RESOLVED"}`. Expect 200 followed by 400 for the missing summary.      |
| 7    | `PATCH {{base}}/incidents/{{id}}/status`                    | Send `{"status":"RESOLVED","resolutionSummary":"Restored the previous deployment"}`. Expect 200 with a non-null `resolvedAt`. |
| 8    | `GET {{base}}/incidents/{{id}}/activities`                  | Expect the creation, assignment, investigation and resolution events. The rejected request adds no event.                     |
| 9    | `POST {{base}}/auth/logout`, then `GET {{base}}/auth/me`    | Expect 200 for logout and 401 for the session read.                                                                           |

The following fictional examples show selected fields from larger responses. Generated identifiers and dates vary.

```json
{
  "success": true,
  "message": "Incident created",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "incidentId": "INC-32CA718E965F2ABC",
    "status": "OPEN",
    "assignedTo": null,
    "__v": 0
  }
}
```

```json
{
  "success": true,
  "message": "Activity history",
  "data": [
    {
      "action": "INCIDENT_RESOLVED",
      "field": "status",
      "previousValue": "INVESTIGATING",
      "newValue": "RESOLVED",
      "resolutionSummary": "Restored the previous deployment",
      "performedBy": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Demo Member"
      }
    }
  ]
}
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "resolutionSummary",
      "message": "Provide a summary only when resolving an incident"
    }
  ]
}
```
