# OpsDesk submission checklist

**Author** · Ganesh Sonwane

**Assessment deadline** · 20 December 2026, 2:26 PM IST

**Documentation review** · 18 December 2026

## README review against the assessment email

| Email item                                   | Evidence                                                                                   | Status                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------- |
| 1. Name and description                      | [OpsDesk overview](../README.md)                                                           | Present                         |
| 2. Features and functionality                | [Workflows](../README.md#features-and-functionality) and [roles](../README.md#permissions) | Present                         |
| 3. Technologies                              | [MERN stack and dependencies](../README.md#architecture-and-data)                          | Present                         |
| 4. Architecture                              | [Architecture and data](../README.md#architecture-and-data)                                | Present                         |
| 5–6. Installation and startup                | [Local setup](../README.md#run-locally)                                                    | Present                         |
| 7. Screenshots or demo                       | [Screenshots](../README.md#screenshots) and [walkthrough](../README.md#demo-walkthrough)   | Present                         |
| 8–9. Code0 experience and 3–5 specific tasks | [Code0](../README.md#code0)                                                                | Awaiting genuine activity notes |

For each completed task, add a short paragraph directly under Code0 in the README. Name the problem and file, describe the extension's advice, explain the decision, and give the independent check and observed outcome. Keep supporting details in the activity record. Remove unused worksheet sections before publishing.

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
- [ ] Review tracked files and Git history for private information, secrets and assessment correspondence. Keep local credentials and databases private. Publish the reviewed project to a **public GitHub repository**.
- [ ] Open the repository while signed out. Verify the latest commit, README, screenshots, diagrams and links. A source ZIP cannot replace the required public URL.
- [ ] Share the public repository URL within 72 hours of receipt. Verify the original message timestamp. The supplied email contains a submission placeholder. Reply in the original thread unless a separate submission link was provided. A hosted demo is optional.

## Local release checks

```sh
git status --short
git diff --check
npm run lint
npm test
npm run build
```

A source archive can be created from a reviewed commit with `git archive --format=zip --prefix=OpsDesk/ -o OpsDesk-source.zip HEAD`. Write it outside the tracked project or move it elsewhere before staging additional work. Uncommitted changes are excluded.
