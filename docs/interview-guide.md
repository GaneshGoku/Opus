# OpsDesk demo and interview guide

Use a disposable local workspace containing the [demo dataset](../README.md#demo-walkthrough). The names and incident reports are fictional. Practice describing each decision in your own words and showing the corresponding code.

## Five-minute demonstration

| Time      | Show                                                                     | Explain                                                                                                                                                                                       |
| --------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:40 | Dashboard                                                                | The team needs to know who owns each report and which incidents still need attention. On a fresh seed, four open plus four investigating gives eight active. Two of those eight are critical. |
| 0:40–1:20 | Select **Investigating** and open **Delivery queue backing up**          | Dashboard links set URL filters. Express validates the query and MongoDB returns one page. Show the service, owner and timeline.                                                              |
| 1:20–2:15 | Select **Resolved**, submit an empty summary, then enter a fictional fix | The form catches the missing summary. The API independently enforces it. The server records the actor, time and transition.                                                                   |
| 2:15–3:00 | Reopen the report                                                        | The current resolution disappears but the summary remains in history. The active count returns to eight. Explain why the report no longer contributes to mean resolution time.                |
| 3:00–4:00 | Open the same incident editor in two tabs                                | Save a new title in one tab. Try saving the older form. Point out the retained draft and review link. An already refreshed tab can show the warning before a second submit.                   |
| 4:00–5:00 | Sign in as a registered member and compare available actions             | Show that the Team link and service administration controls disappear. Show the backend permission test proving a direct request is rejected.                                                 |

If the demo data has changed, compare the counts before and after the action. The 20-report baseline applies only to a fresh seed. Avoid using a real incident or showing the environment file, credentials or session cookie.

## Trace one request

Open [IncidentDetails.jsx](../client/src/pages/IncidentDetails.jsx) and follow a resolution through the code.

1. **Input.** The form offers valid next states from [shared/incidents.js](../shared/incidents.js). Resolving also requires a trimmed summary.
2. **Transport.** [useSave](../client/src/services/operations.js) sends a PATCH to `/api/v1/incidents/:id/status` with the record revision. The browser includes the HTTP-only cookie.
3. **Identity.** [Authentication middleware](../server/src/middleware/auth.js) checks the signature, expiry and issuer, then loads the active user and current role.
4. **Validation and authorization.** [Routes](../server/src/routes/operations.js) validate IDs and payloads. [Lifecycle rules](../server/src/services/lifecycle.js) check the actual assignee and current status. A user cannot make a transition valid by changing the UI.
5. **Persistence.** [Incident writes](../server/src/services/incidentWrites.js) save the report and append an activity. The server supplies the timestamp and actor. Explain the [transaction fallback](../server/src/config/database.js).
6. **Refresh.** On success, React Query marks affected operational data stale. Active views refetch. The next dashboard request recomputes counts from non-archived documents.

## Questions worth rehearsing

### Why use both a JWT and a database lookup?

The signed token identifies the user. The lookup lets a deactivated account or changed role take effect on the next protected request. It costs a database read. Logout only clears the current cookie. Immediate revocation of copied tokens would need additional server-side state.

### How does the system prevent a stale overwrite?

The browser keeps the revision originally loaded into the editor. [checkRevision](../server/src/services/revisions.js) compares it with the current document. Mongoose also checks for another save between reading and writing. A mismatch returns 409. API clients omitting the header lose the earlier check. Reproduce this using [the two-tab case](testing.md) and inspect [the API tests](../server/tests/integration/operations.test.js).

### What happens if the incident is saved but the history write fails?

On a replica set, the transaction rolls back both operations. On standalone MongoDB, an incident can persist without the corresponding event. The API warns the caller to refresh in a detected failure. A crash between writes can still leave a gap. Show [the rollback test](../server/tests/integration/transactions.test.js) and explain why an integration test actually needs a replica set.

### How are incident IDs generated?

Eight random bytes become a hexadecimal code prefixed with `INC-`. A unique index prevents duplicates. A collision is unlikely but possible and produces a conflict. MongoDB ObjectIds are used in routes and relationships. Counting documents would introduce races and could reuse values.

### How do pagination and priority sorting work?

The [query service](../server/src/services/incidentQueries.js) escapes the search text and converts reference IDs for aggregation. It sorts by an allowed field and then by document ID to break ties. A numeric rank gives severity order for priorities. Offset pagination and substring search may get expensive on large datasets. Separate count and list queries can observe different data during writes.

### Why can resolved counts change without a new report?

Resolving moves a record out of active work. Closing keeps it in the resolved total. Reopening clears the resolution timestamp, so the previous duration drops out of the mean. If two completed reports took 1 and 3 minutes, the mean is 2 minutes. Reopen the first and the mean becomes 3 minutes. See [the analytics test](../server/tests/integration/analytics.test.js).

### How would you explain the AI-assisted work?

Separate Codex work recorded in [the development log](development-log.md) from confirmed Code0 activity. For each real Code0 interaction, explain the specific problem, what you accepted or rejected, and how you independently checked the outcome. Use only evidence you actually have.

## Short rehearsal commands

Run these from the repository root to focus on a particular question.

```sh
npm test -- server/tests/integration/operations.test.js
npm test -- server/tests/integration/transactions.test.js
npm test -- server/tests/integration/analytics.test.js
npm test -- client/src/App.test.jsx
```

Before the interview, try explaining one request, one failed test and one remaining limitation without reading the guide. Then open the corresponding implementation to check the explanation.

## Trace an unassigned report

1. **Why does the browser send a string?** An omitted filter means every assignee. The explicit query value `unassigned` selects records without an owner. The listing validator accepts this special value alongside valid IDs. Assignment writes use an ID or null.
2. **Why does the count match the table?** The list service uses the same MongoDB conditions for the aggregation and the count. Only the rows are sorted and paginated. A secondary sort on `_id` breaks ties.
3. **How can a populated queue appear empty?** An archive in another session can remove the last item on page two. The next response reports one page. The UI replaces the stale page in the URL and retains the current filters.
4. **What does the search delay cost?** The input updates immediately. Waiting 300 ms reduces intermediate requests at the cost of a brief delay before results change. It does not change the cost of a single substring query.
