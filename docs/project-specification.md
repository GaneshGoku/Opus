# MASTER PROJECT SPECIFICATION — OPSDESK

## 1. Project Context

I am developing this project as part of a Software Developer Intern technical assessment for Frigga Cloud Labs.

The company requires a small, functional, professional full-stack application developed using the MERN stack. The project will be evaluated based on implementation quality, architecture, maintainability, problem-solving, testing, documentation, AI-assisted development and independent understanding.

This is an internship assessment, not an enterprise production system. Prioritize a complete, reliable, maintainable application over unnecessary complexity.

### Assessment evaluation criteria

- Technical skills and implementation: 25%
- Code quality and maintainability: 20%
- Problem-solving abilities: 15%
- AI tool usage: 15%
- Application functionality and testing: 10%
- GitHub repository and documentation: 10%
- Independent understanding: 5%

### Submission deadline

20 December 2026, 2:26 PM IST.

### Mandatory AI tool requirement

The company requires the use of the Code0 VS Code extension.

Extension URL:
https://marketplace.visualstudio.com/items?itemName=frigga.code0

I must document 3–5 genuine development activities performed using Code0, including:

- The problem or development task.
- How Code0 assisted.
- Suggestions received.
- What I independently verified.
- Changes made.
- Final outcome.

Do not fabricate Code0 usage, screenshots, prompts, test results or development experiences.

Reserve meaningful development tasks for me to perform using Code0. When such a task is reached, provide the necessary context and acceptance criteria and allow me to complete it using the extension.

---

## 2. Project Identity

**Project name:** OpsDesk

**Full title:** OpsDesk — Cloud Incident and Service Management Platform

**Tagline:** Detect. Track. Resolve.

**Application type:** Full-stack incident management web application.

**Target users:**

- Software developers
- DevOps engineers
- IT support teams
- System administrators
- Engineering team managers

### Project description

OpsDesk is a centralized incident management platform that allows engineering teams to manually report, assign, monitor and resolve application and infrastructure incidents.

The application provides incident lifecycle management, service management, team assignment, activity tracking and analytical dashboards.

It is designed to improve operational visibility, accountability and incident resolution workflows.

OpsDesk is not an automated cloud monitoring platform. It does not directly connect to cloud infrastructure in the initial version.

---

## 3. Problem Statement

Software development and IT teams frequently encounter application errors, database failures, service interruptions, deployment issues and infrastructure-related problems.

When incidents are managed through disconnected communication channels, spreadsheets or manual processes, teams may experience:

- Poor incident visibility.
- Unclear responsibility.
- Delayed incident resolution.
- Difficulty prioritizing incidents.
- Missing historical records.
- Inefficient communication.
- Lack of operational insights.

OpsDesk addresses these problems by providing a centralized application where incidents can be created, categorized, prioritized, assigned, monitored and resolved.

---

## 4. Project Objectives

1. Develop a complete MERN stack application.
2. Implement secure user authentication and authorization.
3. Provide incident lifecycle management.
4. Enable assignment of incidents to team members.
5. Maintain historical records of incident activities.
6. Provide operational insights through dashboards.
7. Implement proper validation and error handling.
8. Demonstrate maintainable software architecture.
9. Validate application functionality through testing.
10. Provide professional project documentation.

---

## 5. Technology Stack

### Frontend

- React.js
- Vite
- JavaScript with ES modules
- Tailwind CSS
- React Router DOM
- Axios
- TanStack React Query for server state
- React Hook Form
- Zod
- Recharts
- Lucide React icons
- React Hot Toast or an equivalent lightweight notification library

### Backend

- Node.js
- Express.js
- JavaScript with ES modules
- MongoDB
- Mongoose
- JSON Web Token
- bcrypt or bcryptjs
- Zod for request validation
- dotenv
- cors
- helmet
- express-rate-limit
- cookie-parser
- Morgan or an equivalent request logging library

### Testing

- Vitest
- Supertest
- React Testing Library
- MongoDB Memory Server, if supported by the development environment
- Postman for manual API testing

### Development tools

- VS Code
- Code0 VS Code extension
- Git
- GitHub
- ESLint
- Prettier
- npm

### Optional deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Use compatible stable package versions. Verify the installed Node.js version before selecting dependencies.

Do not introduce TypeScript, Redux, Docker, Kubernetes, microservices, Redis or other unnecessary technologies unless explicitly requested.

---

## 6. Functional Scope

### P0 — Mandatory features

These features must be completed before optional enhancements:

- User registration and login.
- Secure authentication.
- Role-based authorization.
- Dashboard.
- Incident creation.
- Incident listing.
- Incident details.
- Incident editing.
- Incident assignment.
- Incident status management.
- Incident priority management.
- Incident search and filtering.
- Pagination.
- Incident activity history.
- Basic service management.
- Input validation.
- Error handling.
- Responsive frontend.
- Automated backend tests.
- Project documentation.

### P1 — Additional features

Implement only after all mandatory features work:

- Incident comments.
- Advanced analytics.
- Dark and light theme switching.
- CSV export.
- User profile management.
- Additional frontend tests.
- Live deployment.

### Out of scope

Do not implement the following in the initial version:

- Automated infrastructure monitoring.
- Real-time cloud provider integration.
- Kubernetes integration.
- Automated incident detection.
- AI incident prediction.
- Payment systems.
- Email notification infrastructure.
- Multi-tenant organizations.
- Complex SLA management.
- WebSocket-based communication.

---

## 7. User Roles and Permissions

Implement two roles.

### Admin

An administrator can:

- View all incidents.
- Create incidents.
- Update all incidents.
- Assign incidents to team members.
- Change incident priority and status.
- Archive incidents.
- Create and update services.
- Archive services.
- View team members.
- View dashboard analytics.
- View incident activity history.

### Member

A member can:

- Register and log in.
- View incidents within the application.
- Create incidents.
- Edit incidents they reported, subject to workflow restrictions.
- Update the status of incidents assigned to them.
- View services.
- View incident activity history.
- View dashboard analytics.
- Add comments if the comments feature is implemented.

Members cannot:

- Promote themselves to administrator.
- Assign incidents to other users.
- Archive incidents.
- Manage services.
- Perform administrator-only operations.

Public registration must always create a member account.

Create the initial administrator using a secure seed script and environment variables.

Enforce permissions on the backend. Frontend route protection and hidden buttons are not sufficient security controls.

---

## 8. Incident Lifecycle

Every incident follows a defined lifecycle.

### Status values

- OPEN
- INVESTIGATING
- RESOLVED
- CLOSED

### Allowed transitions

- OPEN → INVESTIGATING
- INVESTIGATING → OPEN
- INVESTIGATING → RESOLVED
- RESOLVED → INVESTIGATING
- RESOLVED → CLOSED
- CLOSED → OPEN, administrator only

Reject invalid status transitions.

Require a resolution summary when marking an incident as resolved.

Automatically record the resolution timestamp.

When an incident is reopened, clear the current resolution timestamp and summary while retaining historical information in the activity log.

Record every status transition in the activity history.

### Priority values

- CRITICAL
- HIGH
- MEDIUM
- LOW

### Incident categories

- APPLICATION
- DATABASE
- NETWORK
- INFRASTRUCTURE
- DEPLOYMENT
- SECURITY
- OTHER

### Environment values

- PRODUCTION
- STAGING
- DEVELOPMENT

---

## 9. Application Architecture

Use a modular monolithic architecture with separate frontend and backend applications.

### Request flow

React UI
→ Axios API client
→ Express routes
→ Authentication middleware
→ Authorization middleware
→ Request validation
→ Controller
→ Service layer
→ Mongoose model
→ MongoDB

The response should flow back through the backend to the frontend.

### Architectural principles

- Separation of concerns.
- Single responsibility principle.
- Reusable components.
- Consistent naming conventions.
- Centralized configuration.
- Centralized error handling.
- Explicit validation.
- Minimal coupling.
- Clear business logic.
- Avoid premature abstraction.
- Avoid unnecessary design patterns.

Controllers should handle HTTP requests and responses.

Services should contain meaningful business logic.

Models should define schemas, relationships and database-level constraints.

Middleware should handle cross-cutting concerns such as authentication, authorization, validation and error handling.

---

## 10. Project Directory Structure

Use the following structure as a baseline. Adjust only when there is a clear architectural benefit.

```text
opsdesk/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── incidents/
│   │   │   ├── services/
│   │   │   └── layout/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── incidents/
│   │   │   ├── services/
│   │   │   └── team/
│   │   ├── layouts/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── schemas/
│   │   ├── constants/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── scripts/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── setup/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   ├── architecture.md
│   ├── api-documentation.md
│   ├── testing.md
│   ├── development-log.md
│   └── code0-experience.md
│
├── .gitignore
├── .editorconfig
├── .prettierrc
├── AGENTS.md
├── README.md
└── package.json
```

The root package.json may provide convenient scripts to install dependencies, run both applications, lint, test and build the project.

Do not create empty files or folders merely to make the architecture appear larger.

---

## 11. Database Design

Use MongoDB with Mongoose.

Use timestamps on all primary models.

### Collection 1: Users

Fields:

- `_id`: MongoDB ObjectId.
- `name`: Required string, 2–80 characters.
- `email`: Required, normalized, unique email address.
- `passwordHash`: Required string, excluded from normal query results.
- `role`: ADMIN or MEMBER, default MEMBER.
- `isActive`: Boolean, default true.
- `createdAt`: Timestamp.
- `updatedAt`: Timestamp.

Never expose password hashes in API responses.

### Collection 2: Services

Fields:

- `_id`: MongoDB ObjectId.
- `name`: Required unique normalized service name.
- `description`: Optional string, maximum 500 characters.
- `environment`: PRODUCTION, STAGING or DEVELOPMENT.
- `owner`: Optional reference to User.
- `isArchived`: Boolean, default false.
- `createdAt`: Timestamp.
- `updatedAt`: Timestamp.

Example services:

- Authentication API.
- Payment Gateway.
- Database Cluster.
- Frontend Application.
- Notification Service.

These are demonstration records, not real connected infrastructure.

Do not allow archived services to be selected for new incidents.

### Collection 3: Incidents

Fields:

- `_id`: MongoDB ObjectId.
- `incidentId`: Unique human-readable incident identifier.
- `title`: Required string, 5–120 characters.
- `description`: Required string, 10–5000 characters.
- `priority`: CRITICAL, HIGH, MEDIUM or LOW.
- `status`: OPEN, INVESTIGATING, RESOLVED or CLOSED.
- `category`: Defined incident category.
- `environment`: Defined environment value.
- `service`: Required reference to Service.
- `reportedBy`: Required reference to User.
- `assignedTo`: Optional reference to User.
- `resolutionSummary`: Optional string, required when resolved.
- `resolvedAt`: Optional timestamp.
- `closedAt`: Optional timestamp.
- `isArchived`: Boolean, default false.
- `archivedAt`: Optional timestamp.
- `archivedBy`: Optional reference to User.
- `createdAt`: Timestamp.
- `updatedAt`: Timestamp.

Generate unique incident identifiers on the server.

Use a concurrency-safe mechanism. Do not generate identifiers using the total document count.

Incident IDs may use an atomic counter or a collision-resistant generated identifier.

### Collection 4: Activities

Fields:

- `_id`: MongoDB ObjectId.
- `incident`: Required reference to Incident.
- `performedBy`: Required reference to User.
- `action`: Activity action enum.
- `field`: Optional modified field.
- `previousValue`: Optional value.
- `newValue`: Optional value.
- `message`: Human-readable activity description.
- `createdAt`: Timestamp.

Activity types:

- INCIDENT_CREATED
- INCIDENT_UPDATED
- STATUS_CHANGED
- PRIORITY_CHANGED
- ASSIGNMENT_CHANGED
- INCIDENT_RESOLVED
- INCIDENT_REOPENED
- INCIDENT_ARCHIVED
- COMMENT_ADDED

Generate activities on the server after successful operations.

Users must not be able to directly modify historical activity records.

Handle and document consistency limitations between incident changes and activity creation. Use MongoDB transactions where supported and appropriate.

### Collection 5: Comments — optional

Fields:

- `_id`: MongoDB ObjectId.
- `incident`: Reference to Incident.
- `author`: Reference to User.
- `message`: Required string, maximum 2000 characters.
- `createdAt`: Timestamp.
- `updatedAt`: Timestamp.

### Relationships

- One user can report many incidents.
- One user can be assigned many incidents.
- One service can have many incidents.
- One incident can have many activity records.
- One incident can have many comments.

### Indexes

Create useful indexes for:

- Unique user email.
- Unique incident identifier.
- Incident status.
- Incident priority.
- Incident assigned user.
- Incident service.
- Incident creation date.
- Activity incident reference and creation date.

Choose compound indexes based on actual query patterns.

Do not add unnecessary indexes.

---

## 12. REST API Specification

Base URL:

```text
/api/v1
```

Use RESTful naming conventions.

### Health endpoint

```text
GET /api/v1/health
```

Return application availability without exposing sensitive system information.

### Authentication endpoints

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

### User endpoints

```text
GET /api/v1/users
GET /api/v1/users/assignable
GET /api/v1/users/:id
```

The full user management list is administrator-only.

Return minimal user information for assignment-related operations.

### Incident endpoints

```text
GET    /api/v1/incidents
POST   /api/v1/incidents
GET    /api/v1/incidents/:id
PATCH  /api/v1/incidents/:id
PATCH  /api/v1/incidents/:id/status
PATCH  /api/v1/incidents/:id/priority
PATCH  /api/v1/incidents/:id/assign
DELETE /api/v1/incidents/:id
GET    /api/v1/incidents/:id/activities
```

DELETE should perform soft deletion or archiving rather than permanently deleting incident history.

Restrict archived incident visibility appropriately.

### Incident comments — optional

```text
GET  /api/v1/incidents/:id/comments
POST /api/v1/incidents/:id/comments
```

### Service endpoints

```text
GET    /api/v1/services
POST   /api/v1/services
GET    /api/v1/services/:id
PATCH  /api/v1/services/:id
DELETE /api/v1/services/:id
```

Archiving a service must not destroy its historical incidents.

### Dashboard endpoints

```text
GET /api/v1/dashboard/summary
GET /api/v1/dashboard/status-distribution
GET /api/v1/dashboard/priority-distribution
GET /api/v1/dashboard/incident-trends
GET /api/v1/dashboard/recent-incidents
```

Combine endpoints if it results in a simpler and more efficient design. Document the final API.

---

## 13. Search, Filtering and Pagination

The incident listing API must support:

```text
GET /api/v1/incidents?page=1&limit=10
```

Supported query parameters:

- `page`
- `limit`
- `search`
- `status`
- `priority`
- `category`
- `environment`
- `service`
- `assignedTo`
- `sortBy`
- `sortOrder`

Example:

```text
GET /api/v1/incidents?status=OPEN&priority=HIGH&page=1&limit=10
```

Requirements:

- Server-side pagination.
- Default page size of 10.
- Maximum page size of 100.
- Search by incident title or incident identifier.
- Whitelist sortable fields.
- Validate filter values.
- Escape user-supplied regular expression characters.
- Exclude archived incidents by default.
- Return pagination metadata.
- Use a deterministic secondary sort where needed.

Do not fetch every database record and filter it on the frontend.

---

## 14. API Response Standards

Use a consistent response structure.

### Successful response

```json
{
  "success": true,
  "message": "Incident created successfully",
  "data": {
    "id": "example-id",
    "title": "Authentication API unavailable"
  }
}
```

### Paginated response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

### Error response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

Use appropriate HTTP status codes:

- 200: Successful request.
- 201: Resource created.
- 400: Invalid request.
- 401: Authentication required or invalid credentials.
- 403: Insufficient permissions.
- 404: Resource not found.
- 409: Duplicate resource or conflicting operation.
- 429: Rate limit exceeded.
- 500: Unexpected server error.

Never return production stack traces, password hashes, tokens or database credentials.

---

## 15. Authentication and Security

Implement secure authentication with JWT.

Prefer an HTTP-only cookie-based authentication approach.

### Requirements

- Hash passwords using bcrypt.
- Require a reasonable minimum password length.
- Enforce bcrypt input limits.
- Normalize email addresses.
- Validate registration and login requests.
- Reject duplicate email registrations.
- Use generic invalid-credentials messages.
- Use a strong JWT secret stored in environment variables.
- Set an explicit token expiration.
- Verify tokens on protected routes.
- Retrieve current user permissions securely.
- Reject inactive accounts.
- Use HTTP-only cookies.
- Enable secure cookies in HTTPS production environments.
- Configure appropriate SameSite cookie behavior.
- Clear authentication cookies during logout.
- Apply rate limiting to authentication endpoints.
- Configure CORS using explicit allowed origins.
- Apply Helmet security middleware.
- Limit request body sizes.
- Prevent mass assignment.
- Reject unrecognized or unauthorized update fields.
- Validate MongoDB ObjectIds.
- Prevent NoSQL injection.
- Avoid unsafe rendering of user-generated content.
- Do not log credentials or tokens.

For cookie authentication, protect state-changing requests against CSRF using appropriate origin checks and CSRF protection where required.

Prefer a same-origin deployment or reverse proxy where practical.

If frontend and backend are deployed on different sites, verify cookie behavior, CORS, HTTPS and CSRF protection before claiming deployment is functional.

Do not store JWTs in localStorage unless there is a documented architectural reason and the risks are understood.

Never hardcode secrets.

Never commit `.env` files.

---

## 16. Frontend Design Requirements

Create a modern, professional dashboard inspired by engineering operations platforms.

### Visual direction

- Clean SaaS dashboard.
- Professional typography.
- Consistent spacing.
- Minimal visual clutter.
- Responsive layouts.
- Accessible color contrast.
- Subtle shadows and borders.
- Lucide icons.
- Clear information hierarchy.
- Consistent buttons and form components.

### Suggested dark theme palette

- Main background: `#0B1120`
- Sidebar: `#111827`
- Card background: `#172033`
- Border: `#263247`
- Primary accent: `#6366F1`
- Primary text: `#F8FAFC`
- Secondary text: `#94A3B8`
- Success: `#22C55E`
- Warning: `#F59E0B`
- Error: `#EF4444`

Use these as starting values, adjusting for readability and accessibility.

### Typography

Use Inter or a suitable system font.

Avoid unnecessary external font dependencies.

### Priority colors

- Critical: Red.
- High: Orange.
- Medium: Amber.
- Low: Blue.

### Status colors

- Open: Blue.
- Investigating: Amber.
- Resolved: Green.
- Closed: Neutral gray.

Always include readable text labels. Do not communicate status using color alone.

Avoid excessive gradients, animations, glassmorphism and generic landing-page designs.

---

## 17. Frontend Pages

### Page 1: Login

Route:

```text
/login
```

Components:

- OpsDesk branding.
- Email input.
- Password input.
- Show/hide password.
- Submit button.
- Validation messages.
- Loading state.
- Registration link.
- Authentication error feedback.

### Page 2: Registration

Route:

```text
/register
```

Fields:

- Full name.
- Email.
- Password.
- Confirm password.

Do not provide a role-selection input.

### Page 3: Dashboard

Route:

```text
/dashboard
```

Display:

- Total incidents.
- Open incidents.
- Investigating incidents.
- Resolved incidents.
- Critical active incidents.
- Mean resolution time.
- Incident status distribution.
- Priority distribution.
- Incident trends.
- Recent incidents.

Use actual API data.

Do not hardcode dashboard metrics.

### Page 4: Incident List

Route:

```text
/incidents
```

Include:

- Page heading.
- Create incident button.
- Search input.
- Status filter.
- Priority filter.
- Service filter.
- Assignment filter where applicable.
- Reset filters button.
- Sort controls.
- Paginated table.

Table columns:

- Incident ID.
- Title.
- Service.
- Priority.
- Status.
- Assigned user.
- Created date.
- Available actions.

Include loading, empty and error states.

### Page 5: Create Incident

Route:

```text
/incidents/new
```

Fields:

- Incident title.
- Description.
- Service.
- Category.
- Environment.
- Priority.
- Assigned user, administrator only.

Provide inline validation.

Prevent duplicate submissions.

Redirect to the created incident after success.

### Page 6: Incident Details

Route:

```text
/incidents/:id
```

Display:

- Incident identifier.
- Title and description.
- Priority.
- Status.
- Category.
- Environment.
- Associated service.
- Reported by.
- Assigned user.
- Creation and update timestamps.
- Resolution summary.
- Activity timeline.

Provide permitted actions:

- Edit incident.
- Update status.
- Update priority.
- Assign incident.
- Resolve incident.
- Reopen incident.
- Archive incident.

Use confirmation dialogs for destructive or consequential operations.

### Page 7: Edit Incident

Route:

```text
/incidents/:id/edit
```

Load existing incident data.

Only expose fields the authenticated user is permitted to modify.

### Page 8: Services

Route:

```text
/services
```

Display:

- Service name.
- Environment.
- Owner.
- Description.
- Incident count.
- Active incident count.

Administrators can create, edit and archive services.

Members can view services.

Do not display fabricated service uptime or live health indicators.

### Page 9: Team

Route:

```text
/team
```

Administrator-only page.

Display:

- Team member name.
- Email.
- Role.
- Active status.
- Assigned incident count.

Do not expose password hashes or private authentication data.

### Page 10: Not Found

Route:

```text
/*
```

Provide a clear 404 message and navigation back to the dashboard.

---

## 18. Dashboard Layout

Use a shared authenticated layout.

### Sidebar

- OpsDesk logo.
- Dashboard.
- Incidents.
- Services.
- Team, administrator only.
- Logout.

### Header

- Current page title.
- User information.
- Role indicator.
- Mobile navigation control.
- Optional theme toggle.

### Main content

- Responsive metric cards.
- Charts.
- Data tables.
- Forms.
- Contextual action buttons.

The sidebar should collapse or become a mobile navigation drawer on smaller screens.

---

## 19. Reusable Components

Create reusable components where appropriate:

- Button
- Input
- Textarea
- Select
- Modal
- ConfirmationDialog
- Badge
- PriorityBadge
- StatusBadge
- DataTable
- Pagination
- SearchInput
- FilterBar
- LoadingSpinner
- Skeleton
- EmptyState
- ErrorState
- MetricCard
- ChartCard
- ActivityTimeline
- ProtectedRoute
- RoleProtectedRoute
- Sidebar
- Header
- AppLayout

Do not create unnecessary abstractions for components used only once.

Use semantic HTML, associated form labels, keyboard navigation and visible focus indicators.

---

## 20. Frontend State Management

Use React Context for authentication state.

Use TanStack React Query for:

- API data fetching.
- Loading and error states.
- Query caching.
- Mutations.
- Query invalidation.
- Refetching after changes.

Use local React state for temporary UI state.

Use React Hook Form and Zod for forms.

Do not introduce Redux.

Use a centralized Axios client with environment-based API configuration.

If cookie authentication is used, configure credentials correctly.

Handle 401 responses consistently without creating redirect loops.

---

## 21. Dashboard Analytics Logic

Calculate metrics using actual database records.

### Total incidents

Count all non-archived incidents.

### Active incidents

Count incidents with OPEN or INVESTIGATING status.

### Resolved incidents

Count incidents currently marked RESOLVED or CLOSED.

### Critical active incidents

Count incidents with CRITICAL priority and active status.

### Mean resolution time

Calculate the average duration between incident creation and its current successful resolution timestamp for resolved or closed incidents.

Display N/A when no qualifying incidents exist.

Document how reopened incidents affect this metric.

### Incident trends

Group incident creation records by day over the last 7 or 30 days.

Include dates with zero incidents.

### Status distribution

Group incidents by status.

### Priority distribution

Group incidents by priority.

Use MongoDB aggregation pipelines where appropriate.

Keep analytics calculations consistent and document metric definitions.

---

## 22. Error Handling

Implement a centralized backend error-handling middleware.

Handle:

- Invalid requests.
- Invalid ObjectIds.
- Missing resources.
- Duplicate email addresses.
- Duplicate service names.
- Authentication failures.
- Authorization failures.
- Invalid status transitions.
- Database errors.
- Unexpected server errors.

Use a custom application error class if it simplifies the implementation.

Handle asynchronous route errors consistently.

Frontend requirements:

- Show meaningful error messages.
- Provide retry actions for recoverable failures.
- Display loading indicators.
- Display useful empty states.
- Prevent duplicate submissions.
- Avoid exposing raw server error objects.
- Preserve form input after recoverable errors.

---

## 23. Testing Requirements

Testing is a mandatory assessment component.

### Backend integration tests

Authentication:

- Successful registration.
- Duplicate registration rejection.
- Invalid email rejection.
- Invalid password rejection.
- Successful login.
- Invalid login rejection.
- Protected route without authentication.
- Registration cannot create an administrator.

Incident management:

- Create a valid incident.
- Reject invalid incident data.
- Retrieve incidents.
- Retrieve a single incident.
- Update an incident.
- Reject unauthorized updates.
- Assign an incident as administrator.
- Reject unauthorized assignment.
- Validate status transitions.
- Require a resolution summary.
- Record resolution timestamps.
- Create activity history.
- Archive an incident.
- Exclude archived incidents from normal listings.
- Search incidents.
- Filter incidents.
- Validate pagination.

Service management:

- Create a service as administrator.
- Reject unauthorized service creation.
- Reject duplicate service names.
- Retrieve services.
- Archive services.
- Prevent new incidents referencing archived services.

Analytics:

- Return correct incident counts.
- Return correct priority distribution.
- Return correct status distribution.
- Handle an empty database.
- Calculate mean resolution time correctly.

### Frontend tests

Prioritize meaningful tests for:

- Form validation.
- Status and priority rendering.
- Loading and error states.
- Authentication route protection.
- Incident creation workflow.

### Testing principles

- Use an isolated test database.
- Never execute destructive tests against production data.
- Keep tests deterministic.
- Clean up test data.
- Test successful and unsuccessful scenarios.
- Mock external dependencies only where necessary.
- Run the actual test commands.
- Report actual results.
- Never fabricate passing tests.

### Manual testing

Create a manual testing checklist in `docs/testing.md`.

Record:

- Test case identifier.
- Feature.
- Preconditions.
- Test steps.
- Expected result.
- Actual result.
- Pass/fail status.
- Notes.

Leave unexecuted tests marked as pending.

---

## 24. Database Seed Script

Create a development-only seed script.

Seed:

- One administrator.
- Three or more member accounts.
- Five sample services.
- Approximately 15–25 sample incidents.
- Multiple incident priorities.
- Multiple incident statuses.
- Historical activity records.

Use realistic but fictional sample data.

Use environment variables for administrator credentials.

Do not publish real credentials or secrets.

Prevent accidental execution against a production database.

The seed script should avoid silently deleting existing records.

If destructive reset functionality is necessary, require an explicit development-only flag.

---

## 25. Environment Configuration

### Backend `.env.example`

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/opsdesk
JWT_SECRET=
JWT_EXPIRES_IN=8h
CLIENT_ORIGIN=http://localhost:5173
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

### Frontend `.env.example`

```env
VITE_API_URL=/api/v1
```

Configure the Vite development proxy to forward API requests to the Express backend.

Validate required environment variables at application startup.

Fail clearly when essential configuration is missing.

Never use real secrets in example files.

---

## 26. Development Commands

Provide convenient root-level scripts where practical.

Expected commands:

```bash
npm install
npm run setup
npm run dev
npm run lint
npm run test
npm run build
npm run seed
```

Define and document the actual behavior of each script.

The development command should start the frontend and backend.

The test command should run configured automated tests.

The build command should produce the frontend production build.

The seed command should create development demonstration data.

Do not claim commands work unless they have been implemented and verified.

---

## 27. Git and Version Control

Use professional version control practices.

Suggested commit convention:

```text
chore: initialize MERN project structure
feat: configure Express and MongoDB
feat: implement user authentication
feat: add role-based authorization
feat: implement service management
feat: implement incident lifecycle
feat: add incident activity tracking
feat: build dashboard layout
feat: integrate incident management UI
feat: implement dashboard analytics
test: add authentication integration tests
test: add incident workflow tests
fix: handle invalid incident transitions
docs: add setup and API documentation
```

Requirements:

- Make logical incremental commits.
- Do not fabricate commit history.
- Do not backdate commits.
- Do not commit credentials.
- Do not commit node_modules.
- Commit package lock files.
- Do not push to a remote repository without my approval.
- Do not create a public repository without my approval.

---

## 28. Mandatory Code0 Development Activities

Reserve the following five activities for genuine Code0 usage.

### Activity 1: Architecture review

Use Code0 to review the proposed project structure and separation of concerns.

Independently verify:

- Correct module responsibilities.
- Dependency organization.
- Maintainability.
- Avoidance of circular dependencies.

### Activity 2: Database schema review

Use Code0 to review Mongoose schemas, references and validation rules.

Independently verify:

- Required fields.
- Unique indexes.
- Relationships.
- Database operations.

### Activity 3: Incident API development

Use Code0 to assist with a selected incident endpoint or service function.

Independently verify:

- Request validation.
- Authorization.
- HTTP response codes.
- Database changes.

### Activity 4: Debugging and refactoring

Use Code0 to investigate a genuine issue discovered during development.

Independently reproduce the issue, verify the proposed fix and rerun relevant tests.

If no issue is discovered, use Code0 to review and improve an existing implementation.

### Activity 5: Automated testing

Use Code0 to assist with generating or reviewing selected test cases.

Independently execute the tests and verify their assertions.

### Documentation template

For each completed activity, record:

- Activity title.
- Date.
- Files involved.
- Development problem.
- Actual Code0 prompt.
- Actual Code0 suggestions.
- Changes accepted.
- Changes rejected, if applicable.
- Independent verification.
- Actual final outcome.
- Screenshot reference, if available.

Create `docs/code0-experience.md` with empty activity templates initially.

Do not populate it with fictional experiences.

Do not represent Codex-generated work as Code0-generated work.

---

## 29. Documentation Requirements

### README.md

The final README must contain:

1. Project title.
2. Project description.
3. Problem statement.
4. Objectives.
5. Features.
6. Screenshots or demonstration.
7. Technology stack.
8. Architecture diagram.
9. Database design.
10. Directory structure.
11. Prerequisites.
12. Installation instructions.
13. Environment configuration.
14. Running instructions.
15. Database seeding instructions.
16. API overview.
17. Testing instructions.
18. Actual testing results.
19. Security considerations.
20. Code0 development experience.
21. Known limitations.
22. Future enhancements.
23. Author information.

Author: Ganesh Sonwane.

Only include demonstration links that actually exist.

Do not invent deployment URLs, GitHub repository URLs, screenshots or test coverage percentages.

### Architecture documentation

Create `docs/architecture.md`.

Include:

- High-level architecture.
- Request lifecycle.
- Database relationships.
- Authentication flow.
- Incident lifecycle.
- Frontend state management.
- Design decisions.
- Architectural tradeoffs.

Use Mermaid diagrams where useful.

### API documentation

Create `docs/api-documentation.md`.

Include:

- HTTP method.
- Endpoint.
- Description.
- Authentication requirements.
- Authorization requirements.
- Request body.
- Example response.
- Possible errors.

### Testing documentation

Create `docs/testing.md`.

Include:

- Testing strategy.
- Automated test commands.
- Actual test results.
- Manual test cases.
- Known limitations.

### Development log

Create `docs/development-log.md`.

Record actual implementation milestones, decisions, problems and verified outcomes.

---

## 30. Deployment Requirements

Deployment is optional but desirable.

Do not prioritize deployment over core functionality.

If deployment is performed:

- Use MongoDB Atlas or an appropriate MongoDB instance.
- Configure backend environment variables securely.
- Configure frontend API routing.
- Configure CORS correctly.
- Verify authentication cookie behavior.
- Verify HTTPS.
- Verify all major workflows in the deployed environment.
- Verify that sensitive configuration is not publicly exposed.
- Do not expose database access credentials.

Do not claim the application is deployed until the live deployment has been verified.

---

## 31. Known Limitations

Document limitations honestly.

Expected initial limitations may include:

- Manual incident reporting.
- No automatic infrastructure monitoring.
- No cloud provider integration.
- No email notifications.
- No real-time WebSocket updates.
- Single-team application.
- Limited analytics.
- No automated SLA enforcement.
- Limited scalability testing.

Update this list according to the actual implementation.

Do not describe an unimplemented feature as completed.

---

## 32. Development Roadmap

### Phase 1: Planning and initialization

- Inspect the current workspace.
- Verify Node.js, npm and Git availability.
- Check existing files.
- Finalize dependencies.
- Initialize project structure.
- Create root scripts.
- Configure linting and formatting.
- Create AGENTS.md.
- Create environment examples.
- Create initial documentation.

### Phase 2: Backend foundation

- Configure Express.
- Configure MongoDB.
- Implement environment validation.
- Implement health endpoint.
- Implement centralized error handling.
- Configure security middleware.

### Phase 3: Authentication and authorization

- Implement User model.
- Implement registration.
- Implement login.
- Implement logout.
- Implement current-user endpoint.
- Implement authentication middleware.
- Implement role-based authorization.
- Test authentication.

### Phase 4: Services and incident management

- Implement Service model.
- Implement Incident model.
- Implement Activity model.
- Implement service APIs.
- Implement incident APIs.
- Implement status transitions.
- Implement assignment.
- Implement search and filtering.
- Implement pagination.
- Implement activity tracking.
- Test backend workflows.

### Phase 5: Frontend foundation

- Initialize React and Vite.
- Configure Tailwind CSS.
- Configure routing.
- Configure API client.
- Implement authentication context.
- Configure React Query.
- Create shared layout.
- Create reusable UI components.

### Phase 6: Frontend feature implementation

- Implement login and registration.
- Implement dashboard.
- Implement incident listing.
- Implement incident creation.
- Implement incident details.
- Implement incident editing.
- Implement activity timeline.
- Implement service management.
- Implement team page.

### Phase 7: Integration and analytics

- Integrate frontend and backend.
- Implement dashboard aggregations.
- Connect charts to actual data.
- Validate complete workflows.
- Improve loading and error states.
- Improve responsiveness.

### Phase 8: Testing and quality assurance

- Run automated tests.
- Perform manual testing.
- Fix genuine bugs.
- Review security.
- Review code quality.
- Verify production build.
- Complete Code0 activity documentation.

### Phase 9: Submission preparation

- Capture actual screenshots.
- Finalize README.
- Finalize architecture documentation.
- Finalize API documentation.
- Finalize testing documentation.
- Document known limitations.
- Prepare GitHub repository.
- Deploy if time permits.
- Prepare technical explanation and interview notes.

---

## 33. Acceptance Criteria

The project is considered complete only when:

- The application starts using documented commands.
- MongoDB connects successfully.
- A user can register and log in.
- Administrator permissions work.
- Member restrictions work.
- An administrator can create services.
- A user can create an incident.
- An administrator can assign incidents.
- Authorized users can update incidents.
- Incident status transitions are validated.
- Resolution summaries are enforced.
- Activity history is recorded.
- Incidents can be searched and filtered.
- Pagination works.
- Dashboard metrics use actual database data.
- Incident archiving works.
- Invalid requests are handled appropriately.
- The interface is responsive.
- Major workflows are tested.
- Actual test results are documented.
- Production frontend build succeeds.
- Secrets are excluded from Git.
- Setup instructions are complete.
- Code0 activities are genuinely performed and documented.
- I can explain the implementation independently.

---

## 34. Instructions for Codex

Act as a senior full-stack engineering collaborator.

Follow these rules throughout development:

1. Inspect the existing workspace before making changes.
2. Preserve existing valid files and user modifications.
3. Do not overwrite unrelated work.
4. Follow the project specification.
5. Prioritize mandatory features.
6. Use simple, maintainable solutions.
7. Avoid unnecessary dependencies.
8. Avoid overengineering.
9. Write readable code with meaningful names.
10. Explain important architectural decisions.
11. Explain unfamiliar implementation concepts.
12. Do not leave placeholder implementations for mandatory features.
13. Do not use mock data as a substitute for functional database integration.
14. Development seed data is acceptable when clearly identified.
15. Run relevant checks after implementation.
16. Fix errors rather than ignoring them.
17. Do not claim successful execution without verification.
18. Do not fabricate screenshots, testing results or documentation.
19. Do not fabricate Code0 usage.
20. Preserve meaningful Code0 development activities.
21. Ask for approval before destructive operations.
22. Ask for approval before publishing or pushing the repository.
23. Do not expose secrets.
24. Maintain an actual development log.
25. Keep implementation within the deadline.
26. If a feature is blocked, explain the blocker and propose the simplest viable alternative.
27. If requirements conflict, prioritize security, functional correctness and mandatory assessment criteria.
28. Make reasonable minor implementation decisions independently, but document consequential deviations from this specification.
29. Do not claim production readiness without appropriate verification.
30. Help me understand every important component.

### After completing each phase, provide:

- Summary of completed work.
- Files created or modified.
- Important implementation decisions.
- Commands executed.
- Actual verification results.
- Remaining issues or blockers.
- Concepts I should understand for the interview.
- Recommended next phase.

### AGENTS.md

Create a root AGENTS.md file containing persistent project instructions, architecture conventions, security requirements, testing commands and Code0 documentation restrictions.

Store the complete project specification in `docs/project-specification.md` so future development sessions can reference it.

---

## 35. Initial Execution Instruction

Start with Phase 1.

First inspect the workspace and available development environment.

Then:

1. Present a concise implementation plan.
2. Identify any missing prerequisites.
3. Create the initial project structure.
4. Initialize the frontend and backend applications.
5. Configure compatible dependencies.
6. Create environment example files.
7. Configure development scripts.
8. Create AGENTS.md.
9. Create the initial project documentation.
10. Verify that the initial applications start successfully.

Do not implement all phases in a single uncontrolled operation.

Complete Phase 1, report the actual results and wait for my approval before moving to Phase 2.

The final goal is a fully functional, professionally structured MERN application that satisfies the Frigga Cloud Labs internship assessment and that I can confidently demonstrate and explain.
