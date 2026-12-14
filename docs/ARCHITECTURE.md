# Architecture and implementation notes

## Request creation path

1. `NewRequestPage.jsx` collects the title, description, category, priority, building and room.
2. `AuthContext.jsx` supplies the active bearer token to the shared API helper.
3. `api.js` sends a JSON `POST /api/tickets` request.
4. `ticketRoutes.js` applies authentication and the Zod body validator.
5. `ticketController.js` sets `reporter` from the verified session and creates the initial activity item.
6. `Ticket.js` validates the persisted shape and stores the document in MongoDB.
7. The API returns the created ticket; the React client navigates to its detail page.

## Staff update path

1. Staff opens a ticket detail page.
2. `requireAuth` resolves the user from the verified JWT; `requireStaff` checks the database role.
3. `manageTicketSchema` validates the update body.
4. `ticketWorkflow.js` checks that the requested transition is allowed.
5. The controller records each status/priority/note change in the activity array and saves the ticket.
6. The requester sees the update in the ticket timeline.

## Access-control rules

- Registration always creates a student account.
- Staff accounts are provisioned through the server-side seed script.
- A student list query is constrained to `{ reporter: currentUserId }`.
- A student detail query uses the same ownership constraint; inaccessible records return `404` rather than disclosing whether another user's record exists.
- Only staff can call the management endpoint.

## Design decisions

- **Keep the workflow narrow:** one request lifecycle is more valuable for this assessment than many incomplete modules.
- **Enforce rules on the server:** UI restrictions are helpful, but not a substitute for route-level authorisation or state validation.
- **Record activity as part of the ticket:** it keeps request state and its visible audit trail together for this scale of application.
- **Validate at the API boundary:** client-side required fields improve usability, while server-side Zod schemas remain authoritative.
- **Use explicit scopes:** the same list endpoint provides a student their own work and staff the shared queue without trusting a role or user ID supplied in query parameters.
