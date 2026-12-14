# CampusFix — implementation questions to practise

Use these as prompts to explain the code in your own words. Do not memorise a script; open the referenced files and trace the actual implementation.

## 1. Explain the architecture

**Question:** What happens after a student submits a request?

**Points to cover:** React form → shared `apiRequest` helper → Express route → authentication and Zod validation middleware → controller → Mongoose model → MongoDB → JSON response → request detail page.

**Open:** `NewRequestPage.jsx`, `api.js`, `ticketRoutes.js`, `validate.js`, `ticketController.js`, `Ticket.js`.

## 2. Why is the reporter ID not part of the form?

**Question:** How do you know which student created a request?

**Points to cover:** The JWT identifies the signed-in account. `requireAuth` verifies the token and loads the user from the database. The controller sets `reporter` from `req.user._id`. It does not trust a reporter ID sent by the browser.

**Open:** `auth.js`, `ticketController.js` (`createTicket`).

## 3. How is access control enforced?

**Question:** What stops one student from reading another student's report or changing a status?

**Points to cover:** List/detail filters include the current reporter ID for student accounts. The detail response is `404` when the user is outside that scope. The management route requires both a valid session and the `staff` role.

**Open:** `auth.js`, `ticketController.js` (`scopeFor`, `getTicket`, `listTickets`), `ticketRoutes.js`.

## 4. Why use Zod if HTML forms already have required fields?

**Question:** Isn't frontend validation enough?

**Points to cover:** Browser validation improves the user experience but can be bypassed by direct HTTP requests. Zod runs at the API boundary, validates input again and removes unknown fields before the controller uses the body.

**Open:** `authSchemas.js`, `ticketSchemas.js`, `validate.js`.

## 5. How do you prevent invalid status changes?

**Question:** What if staff tries to move a new request directly to resolved?

**Points to cover:** The frontend receives allowed next states for display, but the backend independently checks `canTransition`. An invalid transition returns `409 Conflict`. The rule lives in a separate service so it can be unit-tested without starting Express or MongoDB.

**Open:** `ticketWorkflow.js`, `ticketController.js` (`manageTicket`), `workflow.test.js`.

## 6. Why store activity entries with the ticket?

**Question:** Why not create a separate history collection?

**Points to cover:** The current workflow is small and each ticket's history is normally read with the ticket. An embedded activity array makes the detail read straightforward and keeps the log with the parent record. If the log became very large or needed independent querying/retention, a separate collection could be a better design.

**Open:** `Ticket.js`, `ticketController.js` (`createTicket`, `manageTicket`, `getTicket`).

## 7. Why MongoDB indexes?

**Question:** What do the indexes improve?

**Points to cover:** Reporter + createdAt helps a student's newest-first list; status/priority/createdAt helps staff queue filtering; category/createdAt helps category filters. Indexes improve read paths but add write/storage overhead, so they should match observed queries.

**Open:** `Ticket.js`.

## 8. What does the test suite cover?

**Question:** How did you verify the application?

**Points to cover:** Workflow unit tests check valid and invalid status transitions. Validation tests exercise schemas. API integration tests use a temporary MongoDB instance and Supertest to exercise registration, authentication, request creation, role restrictions, activity updates and bad input. Be ready to show actual command output from your machine.

**Open:** `server/tests/`.

## 9. What would you improve next?

A realistic next step is secure session handling (HttpOnly refresh cookies and token rotation), followed by file attachments and notifications. Explain why each would be useful and what new security or operational concerns it introduces. Do not claim these features already exist.
