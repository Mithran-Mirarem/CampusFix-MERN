# CampusFix

**A campus maintenance and service-request tracker built with the MERN stack.**

CampusFix gives students one place to report problems with shared campus spaces and gives maintenance staff a focused queue to review, prioritise and resolve those requests. The goal is to make a small but complete workflow easy to follow: report → review → update → resolve.

> Assessment project for the Frigga Cloud Software Developer Intern practical task.

## The problem

Campus maintenance issues are often reported through informal messages or verbal requests. The person reporting an issue may not know whether anyone has seen it, while the team responsible for fixing it has no consistent queue or history.

CampusFix keeps the report, its location, current status and staff updates together.

## Features

### Student account
- Register and sign in with an email address and password.
- Submit a maintenance request with a title, description, category, priority and precise location.
- View only the requests submitted by the signed-in account.
- Search and filter requests by status, category, title or location.
- Open a request to read its status and activity history.

### Maintenance staff account
- Sign in to a staff account created through the seed script. Public registration cannot create staff accounts.
- View the shared maintenance queue and see who reported each issue.
- Filter, search and paginate requests.
- Change a request's status or priority and add a visible update note.
- Follow controlled status transitions so a request cannot jump to an invalid state.

### Engineering details
- React client with responsive layouts and a small, hand-written CSS design system.
- Express REST API with route/controller separation.
- MongoDB persistence through Mongoose models and indexes.
- Password hashing with bcrypt and signed JWT bearer tokens.
- Zod request validation, centralised API errors, authentication and role checks.
- Helmet security headers, CORS allow-list, JSON body-size limit and rate-limited authentication endpoints.
- Automated business-rule, validation and API integration tests.

## Technology stack

| Area | Technology |
|---|---|
| Frontend | React, React Router, Vite, Lucide icons, custom CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | bcryptjs, JSON Web Tokens |
| Validation | Zod |
| Testing | Node.js test runner, Supertest, MongoDB Memory Server |
| Developer workflow | Git, GitHub, CodeZero / Code0 for repository understanding and AI-assisted investigation |

## Application architecture

```text
Browser
  │
  ▼
React application (client)
  ├── Pages: Login, Dashboard, New Request, Request List, Request Detail
  ├── Auth context: session and API access
  └── API helper: fetch + bearer token
          │ HTTP / JSON
          ▼
Express API (server)
  ├── Routes: /api/auth, /api/tickets
  ├── Middleware: authentication, staff authorisation, validation, errors
  ├── Controllers: account and request workflows
  ├── Services: request status-transition rules
  └── Mongoose models: User, Ticket
          │
          ▼
       MongoDB
```

### Main data entities

**User**

- `name`, `email`, `passwordHash`, `role`
- `role` is either `student` or `staff`.
- Public registration always creates a `student`; the staff role is assigned only by the seed script.

**Ticket**

- `title`, `description`, `category`, `building`, `room`, `priority`, `status`, `reporter`
- `activity[]` stores status, priority and staff-note events with the user who made the change and a timestamp.

### Status workflow

```text
New ───────────────► In Progress ─────────────► Resolved
 │                         │
 └────► Rejected            └────► On Hold ─────► In Progress
                              
Resolved ───────────► In Progress  (reopened by staff)
Rejected ──────────► New          (reopened by staff)
```

The allowed transitions are enforced by a backend service, not just by the React form.

## Local setup

### Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB running locally, or a MongoDB Atlas connection string
- Git

### 1. Get the source and install dependencies

```bash
git clone <your-public-repository-url>
cd campusfix
npm run install:all
```

These commands create package lock files for the root tools, API and client. Keep those lock files in your public repository after installation so the assessment environment can reproduce your dependency versions.

### 2. Configure the API

Copy `server/.env.example` to `server/.env` and edit the values.

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/campusfix
JWT_SECRET=
JWT_EXPIRES_IN=12h
ADMIN_NAME=CampusFix Administrator
ADMIN_EMAIL=admin@campusfix.local
ADMIN_PASSWORD=
```

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and paste it into `JWT_SECRET`. Set a unique `ADMIN_PASSWORD` of at least 12 characters before seeding. For MongoDB Atlas, replace `MONGODB_URI` with your own connection string. Do not commit either `.env` file.

### 3. Configure the client (optional)

The default API URL is `http://localhost:5000/api`. To change it, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.

### 4. Create the first staff account

Make sure MongoDB is running, then run:

```bash
npm run seed:admin
```

The script creates one staff account using `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It will not overwrite an existing account. Keep these credentials private.

### 5. Start the application

From the project root:

```bash
npm run dev
```

- React client: `http://localhost:5173`
- Express API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

Register a student account from the UI. Use the staff credentials from the seed step to sign in as maintenance staff.

## API overview

All ticket routes require `Authorization: Bearer <token>` unless otherwise noted.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Register a student |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed-in user | Return current account |
| GET | `/api/tickets` | Signed-in user | List own tickets (student) or all tickets (staff) |
| POST | `/api/tickets` | Signed-in user | Create a ticket |
| GET | `/api/tickets/stats` | Signed-in user | Dashboard counts within the user's access scope |
| GET | `/api/tickets/:ticketId` | Signed-in user | Read a ticket the user is allowed to see |
| PATCH | `/api/tickets/:ticketId/manage` | Staff only | Update status, priority or add a staff note |

Ticket list filters: `status`, `category`, `priority`, `search`, `page` and `limit`. The page size is capped at 50.

See [API details](docs/API.md) for example request bodies and error responses, [architecture notes](docs/ARCHITECTURE.md) for the end-to-end request paths and [interview preparation](docs/INTERVIEW_QA.md) for the main design decisions.

## Testing

From the project root:

```bash
npm test
```

The tests cover input validation, status-transition rules, authenticated workflows, student/staff permissions and request activity history. API integration tests use an in-memory MongoDB instance. The first run may download the MongoDB test binary if it is not already cached.

Also check the production frontend bundle:

```bash
npm run build
```

## Publish to GitHub

1. Create an empty **public** repository on your GitHub account (for example, `campusfix-mern`). Do not initialise it with a second README or `.gitignore`.
2. From this project folder, run:

```bash
git init
git add .
git status   # confirm no .env files or credentials are staged
git commit -m "Build CampusFix maintenance request workflow"
git branch -M main
git remote add origin <your-new-public-repository-url>
git push -u origin main
```

3. Open the public repository in a private/incognito browser window to confirm it is accessible. Add the final URL to your reply to Frigga.

## Screenshots / demonstration

Add screenshots captured from your locally running application to `docs/screenshots/` and update this section before submission. Do not use mock or generated images as evidence of a working app.

Suggested captures:

1. Student dashboard after login.
2. New maintenance request form.
3. Request detail showing its activity timeline.
4. Staff request queue and the status/priority management panel.

A short screen recording can show the same end-to-end journey: student sign-in → create request → staff sign-in → update status → student checks the timeline.

## Code0 / CodeZero development experience

The assessment asks for 3–5 specific Code0 activities. Complete the activity log in [docs/CODE0_ACTIVITY_LOG.md](docs/CODE0_ACTIVITY_LOG.md) after using the extension on this repository. Record the actual prompts, files inspected, what you independently checked and the final result. Do not claim an activity that you did not perform.

The extension is listed in the VS Code Marketplace as **CodeZero** (the email calls it Code0): <https://marketplace.visualstudio.com/items?itemName=frigga.code0>. Install it in VS Code 1.90 or newer, sign in to Frigga, open this repository and add it to the repository graph. CodeZero adds repository context and planning workflows around a coding agent; it does not replace the agent. Its current setup supports an existing Claude Code, Codex, GitHub Copilot CLI or Cursor CLI, or a free OpenRouter connection. A Frigga login does not automatically guarantee a CodeZero seat; if access is denied, ask the company contact or placement coordinator about access. See the [CodeZero setup guide](https://www.frigga.cloud/docs/code0/install-and-connect).

**AI assistance note:** The initial source and documentation were drafted with ChatGPT assistance. Review the implementation, run the tests and be ready to explain every part. The activity log must record actual CodeZero interactions; do not represent the suggested prompts above as completed work.

## Known limitations and next improvements

- This assessment build does not include file uploads, email/push notifications, staff assignment or request deletion.
- Authentication uses a bearer token stored in browser local storage for a compact demo flow. A production deployment should consider secure, HttpOnly refresh cookies, CSRF protections and token rotation.
- There is one seeded staff role; it does not yet support multiple maintenance teams or per-building access rules.
- The app is designed as a small service desk workflow, not as a full facilities-management or asset-management platform.

## Security and submission checklist

- [ ] Replace sample environment values and keep `.env` files out of Git.
- [ ] Create a dedicated MongoDB database for the demo.
- [ ] Run the automated tests and frontend build locally.
- [ ] Verify student and staff flows with two separate accounts.
- [ ] Capture real screenshots or a short demonstration.
- [ ] Complete the Code0 activity log from real extension usage.
- [ ] Confirm the public GitHub repository contains source and documentation but no credentials.
- [ ] Be prepared to explain the auth middleware, role checks, validation, status workflow, indexes and tests.


## Application Screenshots

### Student Dashboard
![Student Dashboard](docs/screenshots/student-dashboard.png)

### Staff Dashboard
![Staff Dashboard](docs/screenshots/staff-dashboard.png)

### Request Details and Management
![Request Details](docs/screenshots/request-details.png)

### My Requests
![My Requests](docs/screenshots/my-requests.png)


## Author

**V. P. Mithramoorthy**  
B.Tech — Artificial Intelligence & Data Science  
GitHub: <https://github.com/Mithran-Mirarem>
