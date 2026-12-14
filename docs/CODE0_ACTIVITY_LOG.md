# Code0 / CodeZero activity log

> Complete this file while using the Frigga CodeZero (Code0) VS Code extension on the CampusFix repository. The entries below are suggested investigations, not claims that they have already been run. Replace every bracketed field with what actually happened. Do not invent outputs or claim that Code0 made a change unless you reviewed that change.

The extension is listed in the marketplace as CodeZero: https://marketplace.visualstudio.com/items?itemName=frigga.code0

## Environment

- Extension version: [record installed version]
- VS Code version: [record version]
- Agent/provider connected in CodeZero: [Claude Code / Codex / GitHub Copilot / Cursor / OpenRouter model / other supported option]
- Date(s) used: [dates]
- Repository branch and commit: [branch + short commit hash]

## Activity 1 — Trace the request-submission workflow

**Suggested prompt**

> Trace one maintenance request from the React form to MongoDB and back. Identify the exact client page, API helper, Express route, middleware, controller, Mongoose model and response path. Do not edit files. Point out any mismatch you can verify in the source.

- Code0 findings: [summarise the actual findings]
- Files inspected: [list exact paths]
- Independent verification: [read the cited code and manually follow the call chain; note what you checked]
- Outcome: [what understanding or correction resulted]

## Activity 2 — Review API validation and access control

**Suggested prompt**

> Review registration, login and ticket creation for trust-boundary mistakes. Check whether a public user can assign themselves the staff role, whether the reporter ID is server-controlled, whether student reads are scoped to their own tickets, and whether staff-only updates are enforced on the server. Do not make changes; report file paths and evidence.

- Code0 findings: [actual findings]
- Files inspected: [list exact paths]
- Independent verification: [test or inspect each reported claim]
- Outcome: [actual fixes or confirmation]

## Activity 3 — Inspect the ticket status workflow

**Suggested prompt**

> Trace the status-update workflow from the staff detail form to the API. Compare the UI options with the server transition rules. Identify transitions that should be rejected and tell me which existing tests cover them. Do not edit files.

- Code0 findings: [actual findings]
- Files inspected: [list exact paths]
- Independent verification: [run the workflow tests and try one invalid transition]
- Outcome: [actual result]

## Activity 4 — Improve test coverage

**Suggested prompt**

> Inspect the current validation, workflow and API integration tests. Suggest the five most valuable missing edge cases for this application. Do not add tests yet. Explain the expected result and which layer should be tested.

- Code0 findings: [actual suggestions]
- Files inspected: [list exact paths]
- Independent verification: [decide which cases are valid and implement only those you understand]
- Outcome: [test cases added, commands run and results]

## Activity 5 — Code review before submission

**Suggested prompt**

> Review the current working tree as if preparing a pull request for a small student-built MERN application. Look for correctness bugs, security issues, poor error handling, confusing names and missing tests. Prioritise findings by severity, cite exact files/lines, and do not make changes.

- Code0 findings: [actual findings]
- Files inspected: [list exact paths]
- Independent verification: [reproduce or disprove each important finding]
- Outcome: [fixes made and verification results]

## Reflection

[In 4–6 sentences, describe where Code0 saved investigation time, where its suggestion was incomplete or wrong, and how you verified the final implementation yourself. Use real examples from your session.]
