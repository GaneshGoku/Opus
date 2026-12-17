# Architecture proposal

Phase 1 runs a React entry page and a local Express listener. Vite proxies /api to port 5000. The listener imports the app so Supertest can exercise it without starting the development server.

## Planned request path

React → Axios → Express route → authentication, authorization and validation → controller → service → Mongoose → MongoDB.

React Context holds the signed-in user. React Query caches server data. The API will verify the JWT cookie and load current permissions on protected requests.

Users report and receive incidents. Each incident references a service. Activities reference an incident and actor. Archive flags preserve historical links. Separate activity writes require a transaction or documented consistency handling.

Open incidents move to investigating, then resolved with a summary, then closed. Investigating may return to open. Resolved may return to investigating. Only admins may reopen closed incidents. Reopening clears current resolution data while preserving history.
