# Suggested 4–5 minute assessment demonstration

Run the app locally with two browser profiles or one normal window and one private window. Use one student account and the seeded staff account.

## 1. Explain the problem (20–30 seconds)

“CampusFix is a small campus maintenance tracker. It replaces informal reports with a request record that has a location, priority, status and visible update history.”

## 2. Student journey (60–90 seconds)

1. Register or sign in as a student.
2. Open **Report an issue**.
3. Submit a realistic example, such as a projector not working in a named block and room.
4. Open the new request and point out its generated request ID, initial `New` status and first activity item.
5. Return to **My requests** and demonstrate search or status filtering.

## 3. Staff journey (60–90 seconds)

1. Sign out and sign in with the seeded staff account.
2. Open the request queue and find the ticket created in the student journey.
3. Open the ticket, set it to `In Progress`, select a priority and add a short note.
4. Save and show the activity item recorded by the API.
5. Optionally set the ticket to `Resolved` and save again.

## 4. Explain the implementation (60 seconds)

Use one request as the thread through the code:

- React form: `client/src/pages/NewRequestPage.jsx`
- shared request helper: `client/src/lib/api.js`
- API route: `server/src/routes/ticketRoutes.js`
- authentication / staff checks: `server/src/middleware/auth.js`
- input schema: `server/src/validators/ticketSchemas.js`
- controller: `server/src/controllers/ticketController.js`
- persistence model: `server/src/models/Ticket.js`
- status rules: `server/src/services/ticketWorkflow.js`

## 5. Show verification (30–45 seconds)

Run `npm test` and `npm run build` before the meeting. Explain at least one rejected action: a student trying to use the staff endpoint receives `403`, and a staff member attempting an invalid status transition receives `409`.

Do not present a command as passed unless you ran it successfully on the machine you are demonstrating from.
