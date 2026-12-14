# CampusFix API reference

Base URL: `http://localhost:5000/api`

All request and response bodies use JSON. Ticket endpoints require a bearer token.

## Authentication

### `POST /auth/register`

Creates a student account. The client cannot request the `staff` role.

```json
{
  "name": "Mira Student",
  "email": "mira@example.edu",
  "password": "CampusFix123"
}
```

Returns `201 Created` with `{ "success": true, "data": { "user": {...}, "token": "..." } }`.

### `POST /auth/login`

```json
{
  "email": "mira@example.edu",
  "password": "CampusFix123"
}
```

Returns the public user fields and a signed JWT. Password hashes are never returned.

### `GET /auth/me`

Returns the currently authenticated user. Requires `Authorization: Bearer <token>`.

## Tickets

### `POST /tickets`

Creates a ticket for the authenticated user. `status` and `reporter` are server-controlled and must not be accepted from the client.

```json
{
  "title": "Projector is not working",
  "description": "The projector in the second floor lab does not turn on.",
  "category": "Classroom Equipment",
  "building": "Main Block",
  "room": "Lab 204",
  "priority": "Medium"
}
```

Valid categories: `Electrical`, `Plumbing`, `Internet & Network`, `Classroom Equipment`, `Furniture`, `Cleanliness`, `Other`.

Valid priorities: `Low`, `Medium`, `High`.

### `GET /tickets`

Students receive only their own tickets. Staff receive the shared queue.

Optional query parameters:

- `status`: `New`, `In Progress`, `On Hold`, `Resolved`, `Rejected`
- `category`: one of the valid categories
- `priority`: `Low`, `Medium`, `High`
- `search`: searches title, description, building and room
- `page`: positive integer, defaults to `1`
- `limit`: integer from `1` to `50`, defaults to `10`

The response includes `tickets` and `pagination` metadata.

### `GET /tickets/:ticketId`

Returns one ticket and its activity history if the signed-in user is allowed to see it. Staff responses also include the allowed next status transitions.

### `GET /tickets/stats`

Returns counts scoped to the signed-in user's access: total, active, resolved, high-priority open requests, status counts and category counts.

### `PATCH /tickets/:ticketId/manage`

Staff only. At least one field must be provided.

```json
{
  "status": "In Progress",
  "priority": "High",
  "note": "A technician has been assigned to inspect the issue."
}
```

Any provided status must follow the defined transition table. A staff note is added to the activity history and is visible to the requester.

## Errors

Errors use a consistent structure:

```json
{
  "success": false,
  "message": "Please check the submitted information.",
  "details": [
    { "field": "title", "message": "Title must contain at least 5 characters." }
  ]
}
```

Common status codes: `400` invalid input or identifier, `401` missing/invalid token, `403` insufficient role, `404` missing resource, `409` duplicate or invalid state transition, `429` too many authentication requests, `500` unexpected server error.
