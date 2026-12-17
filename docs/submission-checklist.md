# OpsDesk submission checklist

**Author** · Ganesh Sonwane

**Assessment deadline** · 20 December 2026, 2:26 PM IST

**Local review** · 17 December 2026

This is a local submission candidate. The [project specification](project-specification.md) requires genuine Code0 activity evidence and independent understanding. Both depend on the author.

## Evidence against the acceptance criteria

| Requirement                                             | Evidence                                                                                                                                             | Local status                                   |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Setup, database connection and health                   | [README](../README.md), [checks 01, 02 and 19](testing.md)                                                                                           | Verified                                       |
| Registration, sign-in and logout                        | [Authentication tests](../server/tests/integration/auth.test.js), checks 05–06                                                                       | Verified                                       |
| Admin and member access boundaries                      | [Operations tests](../server/tests/integration/operations.test.js), checks 07–09 and 18                                                              | Verified                                       |
| Service creation, editing and archiving                 | [Catalog](screenshots/services.jpg), checks 14 and 16                                                                                                | Verified                                       |
| Report creation, editing, assignment and status changes | [Timeline](screenshots/incident-history.jpg), checks 09, 11, 12 and 16                                                                               | Verified                                       |
| Required summaries and historical records               | [Lifecycle rules](../server/src/services/lifecycle.js), [transaction regression](../server/tests/integration/transactions.test.js), checks 12 and 18 | Verified with documented standalone limitation |
| Search, filters, sorting and pagination                 | [Queue](screenshots/incidents.jpg), operations tests and check 13                                                                                    | Verified                                       |
| Dashboard based on actual records                       | [Dashboard](screenshots/dashboard.jpg), [analytics tests](../server/tests/integration/analytics.test.js), checks 10 and 15                           | Verified                                       |
| Invalid requests and edit conflicts                     | [HTTP tests](../server/tests/integration/app.test.js), operations tests, checks 03 and 17                                                            | Verified                                       |
| Responsive screens                                      | [Mobile form](screenshots/mobile-report.jpg), checks 04, 13 and 14                                                                                   | Verified at tested widths                      |
| Tests, client build and setup instructions              | [Verification record](testing.md), [commands](../README.md#tests-and-commands)                                                                       | Verified locally                               |
| Environment files and dependencies excluded             | [Ignore rules](../.gitignore), [client example](../client/.env.example), [server example](../server/.env.example)                                    | Only example environment files tracked         |
| Code0 usage                                             | [Activity templates](code0-experience.md)                                                                                                            | Pending author evidence                        |
| Independent explanation                                 | [Interview guide](interview-guide.md)                                                                                                                | Pending author rehearsal                       |

## Before sharing

- [ ] Supply 3–5 genuine Code0 activity records. The reserved activities are architecture review, schema review, incident API work, debugging or refactoring, and automated tests. Include the actual prompts, suggestions, files, dates, decisions, verification and outcomes. Redact secrets from evidence.
- [ ] Reconcile any follow-up changes with the [development log](development-log.md). Rerun lint, tests and build if the code changes. Update the activity status in the README and regenerate the archive after adding evidence.
- [ ] Rehearse the demo with a separate member account. Be ready to explain why a stale edit returns 409, which users can reopen a closed report and what standalone MongoDB cannot guarantee.
- [ ] Review the repository and choose its visibility before publishing. No remote URL, deployment link or public repository is claimed here.
- [ ] If submitting a GitHub link, confirm the evaluator can access it and check the rendered README images and diagrams. A source ZIP omits Git history. Retain the original checkout for commit history.
- [ ] Submit through the assessment channel before the deadline. Deployment is optional. Only include a verified live URL.

## Local release checks

```sh
git status --short
git diff --check
npm run lint
npm test
npm run build
```

A source archive can be created from a reviewed commit with `git archive --format=zip --prefix=OpsDesk/ -o OpsDesk-source.zip HEAD`. Write it outside the tracked project or move it elsewhere before staging additional work. Uncommitted changes are excluded.
