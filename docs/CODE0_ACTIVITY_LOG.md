# CodeZero Activity Log – CampusFix

**Project:** CampusFix – MERN Stack Application  
**Tool:** CodeZero VS Code extension (Frigga Labs)  
**AI provider used:** OpenRouter – Auto (free)  
**Activity scope:** Four read-only repository analysis activities  

## Purpose

This log records four CodeZero activities performed to understand and review the CampusFix application. The activities covered repository architecture, the maintenance-request workflow, authentication and role-based access control, and the existing testing strategy.

All four CodeZero investigations were requested as read-only analyses. No application source files were intentionally modified as part of these activities. Findings below are summaries of the CodeZero responses, not a claim that an independent security audit or complete manual verification has been performed.

---

## Activity 1 – Codebase Architecture Analysis

**Objective:** Understand the repository structure, technology stack, application entry points, and responsibilities of important directories and files.

**Prompt used:**

> Analyse the CampusFix repository and identify the top-level project folders, frontend technology stack, backend technology stack, database technology, main application entry points, and purpose of important folders. Use actual repository files as evidence. Do not modify, create, or delete any files.

**CodeZero findings:**

- `client/` contains the React frontend application.
- `server/` contains the Node.js and Express API.
- `docs/` contains project documentation and screenshots.
- The frontend stack includes React 19, Vite 7, and React Router DOM 7.
- The backend stack includes Node.js, Express 5, Mongoose, bcryptjs, jsonwebtoken, and Zod.
- MongoDB is accessed through Mongoose.
- The frontend entry point identified was `client/src/main.jsx`.
- The backend entry point identified was `server/src/server.js`.
- Express application configuration was identified in `server/src/app.js`.
- Important backend areas include `models/`, `routes/`, `controllers/`, `middleware/`, `services/`, `validators/`, and `config/`.

**Key learning:** CampusFix is organised as a full-stack application with separate frontend, backend, and database responsibilities. The frontend handles the user interface and client-side session state; the backend exposes API routes and application logic; MongoDB stores application records.

**Outcome:** Obtained an overview of the repository structure, major technologies, entry points, and the purpose of important project folders.

**Verification note:** CodeZero cited repository files and package manifests. Manually compare the cited files with these findings before describing them as independently verified.

**Code changes:** None as part of this activity.

**Suggested evidence screenshot:** `codezero-activity-01-architecture.png`

---

## Activity 2 – End-to-End Maintenance Request Workflow Analysis

**Objective:** Trace how a student maintenance request moves from the React form through the API and backend processing to MongoDB and the frontend response.

**Prompt used:**

> Trace the complete maintenance request creation workflow in CampusFix, starting from `NewRequestPage`. Follow form submission, API client, Express route, authentication middleware, validation middleware, ticket controller, Mongoose model, MongoDB persistence, API response, and frontend update. Identify actual files and functions. Do not modify, create, or delete any files.

**CodeZero findings:**

1. `client/src/pages/NewRequestPage.jsx` handles the form submission through its `submit()` function.
2. `client/src/context/AuthContext.jsx` exposes the authenticated request function, which uses `client/src/lib/api.js` and `apiRequest()`.
3. The API client sends a `POST` request to `/api/tickets` and attaches the bearer token when available.
4. `server/src/routes/ticketRoutes.js` defines the ticket creation route.
5. `server/src/middleware/auth.js` verifies the JWT and loads the current user.
6. `server/src/middleware/validate.js` applies the Zod schema from `server/src/validators/ticketSchemas.js`.
7. `server/src/controllers/ticketController.js` creates the ticket, assigns the authenticated user as reporter, and creates the initial activity entry.
8. `server/src/models/Ticket.js` defines the Mongoose ticket schema and indexes.
9. `server/src/config/db.js` handles the MongoDB connection through Mongoose.
10. The controller returns a `201 Created` response containing the created ticket. The frontend navigates to the ticket detail route. The ticket-list page separately fetches ticket data when it loads or its dependencies change.

**Key learning:** The workflow uses a sequence of client form handling, authenticated HTTP communication, route middleware, validation, controller logic, database persistence, and an API response. Authentication and validation occur before the ticket controller processes the submitted data.

**Outcome:** Obtained an end-to-end trace of the maintenance-request creation path and identified the main files involved at each layer.

**Verification note:** CodeZero cited source files and functions. Independently inspect the cited functions before describing this trace as manually verified. In particular, distinguish navigation to the new ticket's detail page from a later fetch of the ticket list; do not claim that the dashboard is updated immediately unless the code confirms that behaviour.

**Code changes:** None as part of this activity.

**Suggested evidence screenshot:** `codezero-activity-02-workflow.png`

---

## Activity 3 – Authentication and Role-Based Access Control Security Review

**Objective:** Review registration, password handling, JWT authentication, role enforcement, protected routes, and ticket ownership checks.

**Prompt used:**

> Perform a read-only security review of authentication and role-based access control in CampusFix. Investigate registration, password hashing, login verification, JWT generation and verification, authentication middleware, Student and Staff permissions, protected API endpoints, and ticket ownership. Identify weaknesses with evidence from actual source files. Distinguish confirmed findings from theoretical risks. Do not modify any files.

**CodeZero findings:**

- Public registration was reported to assign the `student` role in `server/src/controllers/authController.js`.
- Passwords were reported to be hashed with bcrypt using a cost factor of 12.
- The user model was reported to protect the password hash field from normal query selection.
- JWT generation was reported to use the user identifier as the token subject, with a default expiration of 12 hours.
- `server/src/middleware/auth.js` was reported to verify the JWT and retrieve the current user from MongoDB.
- Staff-only ticket management was reported to use `requireStaff` middleware.
- Ticket queries for students were reported to be scoped to the authenticated user's own records through `scopeFor(user)` in `server/src/controllers/ticketController.js`.
- CodeZero reported no confirmed authentication bypass, privilege escalation, or cross-student IDOR in the source it reviewed.

**Hardening opportunities identified by CodeZero:**

- Review token lifetime, revocation, and refresh-token handling.
- Review browser token storage and the potential impact of a future cross-site scripting vulnerability.
- Consider stronger login-abuse controls and multi-factor authentication for staff.
- Consider rate limiting for authenticated ticket creation and writes.
- Consider email verification and additional authentication-related tests where appropriate.

**Key learning:** Authentication establishes the user's identity, while authorization determines which operations that user may perform. Server-side role checks and ownership-scoped database queries are important protections and should not rely only on frontend route restrictions.

**Outcome:** Obtained a source-based overview of the application's authentication and authorization design, together with a list of possible hardening improvements.

**Limitations:** This was a source-code review. No penetration test, live attack simulation, or independent security certification was performed. The absence of a vulnerability in the reviewed code is not proof that the complete application is secure.

**Verification note:** Manually inspect the cited authentication, route, model, and controller files before treating the findings as independently verified.

**Code changes:** None as part of this activity.

**Suggested evidence screenshot:** `codezero-activity-03-security-review.png`

---

## Activity 4 – Testing Strategy and Debugging Analysis

**Objective:** Understand the existing test organisation and assess which application behaviours are covered by the test files, as well as identify potential gaps.

**Prompt used:**

> Perform a read-only analysis of the CampusFix testing strategy. Inspect the actual test files and configuration. Analyse the testing framework, test organisation, authentication and authorization tests, ticket creation and validation, staff management, status transitions, error handling, database isolation, and missing test coverage. Suggest additional useful tests and improvements. Clearly distinguish existing tests from suggested tests. Do not modify files or execute the test suite.

**CodeZero findings:**

- The test command in `server/package.json` was reported as `node --test`.
- The test framework is Node.js built-in `node:test`.
- Supertest is used for HTTP API testing.
- `mongodb-memory-server` is used to provide an isolated MongoDB instance for API tests.
- `server/tests/api.test.js` contains API-level tests for health, ticket creation, access control, staff management, ownership, protected routes, and validation responses.
- `server/tests/validation.test.js` contains tests for input validation schemas.
- `server/tests/workflow.test.js` contains tests for ticket status-transition logic.

**Potential gaps identified by CodeZero:**

- Expired-token behaviour.
- Rate-limit behaviour.
- Duplicate email registration.
- Malformed JSON and invalid content types.
- Invalid ObjectId values and additional enum/boundary cases.
- CORS and preflight behaviour.

**Key learning:** The test suite separates API integration tests, schema-validation tests, and business-logic tests. In-memory database testing can reduce dependence on a real development database and make API tests more repeatable.

**Outcome:** Obtained an overview of the testing framework, test organisation, existing test areas, and additional test scenarios that could improve confidence in the application.

**Limitations:** CodeZero did not execute the test suite during this activity. Suggested test cases were recommendations only; they were not implemented or reported as passing. The response included estimated coverage percentages, but no measured coverage report was produced, so those percentages are not recorded here as actual coverage metrics.

**Verification note:** Inspect the three test files and test configuration to confirm the listed test names and behaviours. Do not infer exact test counts or measured code coverage from this summary.

**Code changes:** None as part of this activity.

**Suggested evidence screenshot:** `codezero-activity-04-testing-analysis.png`

---

## Overall Summary

The four CodeZero activities provided a structured review of CampusFix:

1. **Architecture:** repository organisation and technology stack.
2. **Workflow:** end-to-end maintenance-request creation and data flow.
3. **Security:** authentication, authorization, role enforcement, and ownership checks.
4. **Testing:** test framework, test organisation, existing test areas, and potential coverage gaps.

These activities were performed as read-only analyses. The findings should be checked against the cited working-tree files before final submission. No additional fifth activity is part of this log.

## Screenshot Evidence Checklist

Store genuine screenshots of the completed CodeZero sessions in `docs/screenshots/`. Use the following filenames, or adjust the names to match the files actually saved:

- `codezero-activity-01-architecture.png`
- `codezero-activity-02-workflow.png`
- `codezero-activity-03-security-review.png`
- `codezero-activity-04-testing-analysis.png`

Do not create placeholder screenshots or claim evidence that has not been captured. Check that screenshots do not expose API keys, passwords, database connection strings, access tokens, or personal information before committing them.
