# API baseline

No business endpoints are registered in Phase 1. GET /api/v1/missing requires no credentials or body and exercises the unmatched-route handler.

HTTP 404

```json
{ "success": false, "message": "Route not found", "errors": [] }
```

The planned API starts at /api/v1. See section 12 of the specification.
