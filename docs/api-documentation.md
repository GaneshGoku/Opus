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

Validation errors include field and message entries in errors. Service, incident and dashboard APIs remain planned.
