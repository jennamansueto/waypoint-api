# waypoint-api

REST API service for the Waypoint project tracking platform.

## Architecture

This is the core backend service. It handles all data persistence and business logic, and publishes webhook events to [waypoint-events](https://github.com/jennamansueto/waypoint-events) for async processing (notifications, digests, etc.).

```
waypoint-web (React frontend)
      │
      ▼  REST / JSON
waypoint-api (this service)
      │
      ▼  POST /webhooks/ingest
waypoint-events (event processor)
```

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Database:** SQLite via better-sqlite3
- **Auth:** JWT (Bearer token)
- **Validation:** Zod

## Getting Started

```bash
npm install
npm run seed    # populate with demo data
npm run dev     # start on http://localhost:3001
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check (no auth) |
| `GET` | `/api/projects` | List all projects |
| `POST` | `/api/projects` | Create a project |
| `GET` | `/api/projects/:id` | Get a project |
| `PATCH` | `/api/projects/:id` | Update a project |
| `GET` | `/api/tasks?project_id=X` | List tasks for a project |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks/:id` | Get a task |
| `PATCH` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/members` | List all members |
| `POST` | `/api/members` | Create a member |
| `GET` | `/api/members/:id` | Get a member |
| `GET` | `/api/tasks/:taskId/comments` | List comments (cursor pagination) |
| `POST` | `/api/tasks/:taskId/comments` | Add a comment |
| `PATCH` | `/api/comments/:id` | Edit a comment |
| `GET` | `/api/tasks/:taskId/comments/count` | Get comment count |

## Event Publishing

When tasks or comments are created/updated, the API publishes webhook events to the events service:

- `task.created` — new task added
- `task.assigned` — task assignee changed
- `task.updated` — any task field changed
- `comment.added` — new comment on a task

Events are fire-and-forget (non-blocking). Configure the events service URL via `EVENTS_SERVICE_URL` env var (default: `http://localhost:4000`).

## Testing

```bash
npm test          # run tests with coverage
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `DB_PATH` | `./waypoint.db` | SQLite database path |
| `JWT_SECRET` | `waypoint-dev-secret-key` | JWT signing secret |
| `EVENTS_SERVICE_URL` | `http://localhost:4000` | waypoint-events webhook URL |
