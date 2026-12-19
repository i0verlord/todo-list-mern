# To-Do List

A mobile-first to-do list app built with the MERN stack. Tasks are scheduled for a specific date and time, grouped by week (Monday to Sunday), and tracked from a home screen that shows open and completed counts per week. The React client talks to its own Express and MongoDB API, which also runs as a Netlify Function in production.

- Live demo: https://weekly-todo-mern.netlify.app
- Repository: https://github.com/i0verlord/todo-list-mern

## Features

Mapped to the assignment:

- Create a task with a required title, optional description, required date and time, and optional priority (low, medium, high).
- Edit any attribute of a task.
- Delete a task by swiping its row left and tapping the trash action.
- Search tasks by keyword across title and description, with view, edit and delete available from the results.
- Home screen with a Monday to Sunday week strip, a summary of open and completed tasks, and a card per week showing its counts. Selecting a week expands its tasks.
- Mark a task as completed or in progress; the week's counts update immediately.
- Responsive layout built from the Figma file with Tailwind CSS.

## Tech stack

- MongoDB with Mongoose 8
- Express 5, Zod for validation, Helmet and CORS
- React 19 with Vite, Tailwind CSS 4
- Vitest, Supertest, mongodb-memory-server, React Testing Library
- Netlify (static hosting plus one serverless function via `serverless-http`)

## Architecture

```
.
|-- client/               React app (Vite)
|   `-- src/
|       |-- api/          fetch wrapper for the REST API
|       |-- components/   UI components
|       |-- hooks/        task list, week data, swipe, debounce
|       |-- lib/          date and form helpers
|       `-- pages/        Home
|-- server/               Express API
|   `-- src/
|       |-- app.js        createApp(): middleware and routes
|       |-- routes/       /api/tasks
|       |-- services/     weekly aggregation
|       |-- validation/   Zod schemas
|       |-- models/       Mongoose Task model
|       `-- server.js     local entry point
|-- netlify/functions/    api.js, serverless wrapper around createApp()
`-- netlify.toml
```

Request flow in production: the browser calls `/api/...` on the same origin. Netlify rewrites `/api/*` to `/.netlify/functions/api/:splat`. The function connects to MongoDB (the connection is cached across warm invocations), maps the path back to `/api/...` and hands the request to the Express app. Locally, the Vite dev server proxies `/api` to the Express server on port 5000.

## API reference

Every task is returned as:

```json
{
  "id": "665f...",
  "title": "Buy milk",
  "description": null,
  "dueAt": "2026-12-21T09:30:00.000Z",
  "priority": "high",
  "status": "in_progress",
  "createdAt": "...",
  "updatedAt": "..."
}
```

`priority` is `"low"`, `"medium"`, `"high"` or `null`. `status` is `"in_progress"` or `"completed"`.

| Method and path | Success | Notes |
|---|---|---|
| `GET /api/health` | 200 `{ "status": "ok" }` | |
| `GET /api/tasks` | 200 `{ "tasks": Task[] }`, sorted by `dueAt` then `createdAt` ascending | Query `q`: case-insensitive substring match on title or description, trimmed, empty means no filter, more than 100 characters is a 400. Query `from` and `to`: ISO datetimes, `dueAt >= from` and `dueAt < to`, invalid is a 400. |
| `GET /api/tasks/weeks` | 200 `{ "weeks": [{ "weekStart": "YYYY-MM-DD", "weekEnd": "YYYY-MM-DD", "open": n, "completed": n, "total": n }] }`, sorted by `weekStart` | Query `tz`: IANA zone, default `UTC`, invalid or repeated is a 400. Weeks run Monday to Sunday in that zone. Only weeks with at least one task are returned. |
| `GET /api/tasks/:id` | 200 `{ "task": Task }` | Unknown or malformed id is a 404. |
| `POST /api/tasks` | 201 `{ "task": Task }` | Body: `title` (required, 1 to 120 characters), `dueAt` (required, ISO 8601 with date and time), `description` (optional, up to 1000 characters), `priority` (optional). `status` defaults to `in_progress`. A blank description is stored as `null`. Unknown fields are ignored. |
| `PATCH /api/tasks/:id` | 200 `{ "task": Task }` | Any subset of `title`, `description`, `dueAt`, `priority`, `status`. `description` and `priority` may be `null` to clear them. An empty body is a 400. Unknown id is a 404. |
| `DELETE /api/tasks/:id` | 204, no body | Unknown id is a 404. |
| Any other route | 404 `{ "error": { "message": "Not found" } }` | A malformed JSON body is a 400. |

Errors always have the shape `{ "error": { "message": string, "details"?: [{ "path": string, "message": string }] } }`. Validation failures return 400 with the message `Validation failed` and a `details` array.

## Local setup

Requirements: Node.js 22 (20.19 or newer also works) and a MongoDB instance.

1. Install dependencies from the repository root:

   ```
   npm install
   ```

2. Start MongoDB, either with a local install or with Docker:

   ```
   docker run -d -p 27017:27017 mongo:8
   ```

3. Create the server environment file:

   ```
   cp server/.env.example server/.env
   ```

   | Variable | Default | Purpose |
   |---|---|---|
   | `MONGODB_URI` | `mongodb://127.0.0.1:27017/todo` | MongoDB connection string |
   | `PORT` | `5000` | Port for the local API server |
   | `CORS_ORIGIN` | none | Comma-separated list of allowed origins; all origins are allowed when unset |

4. Run the API and the client together:

   ```
   npm run dev
   ```

   The client is served at http://localhost:5173 and proxies `/api` to http://localhost:5000.

To point a client build at a separate API host, set `VITE_API_URL` at build time. It is empty by default, which means same-origin `/api`.

## Testing

```
npm test
```

This runs both workspaces with Vitest. Server tests use Supertest against an in-memory MongoDB, so no database needs to be running. They include a test that invokes the Netlify function handler with Lambda-style events. Client tests use React Testing Library with jsdom.

## Deployment (Netlify)

1. Create a free cluster on MongoDB Atlas, add a database user, and copy the connection string.
2. In Atlas, under Network Access, allow `0.0.0.0/0`. Netlify Functions do not have fixed IP addresses.
3. Push the repository to GitHub.
4. In Netlify, choose Add new site, then Import an existing project, and select the repository.
5. Leave the build settings as they are. `netlify.toml` sets the build command (`npm run build`), the publish directory (`client/dist`), the functions directory (`netlify/functions`), Node 22, and the redirects for `/api/*` and the single-page app fallback.
6. Under Site configuration, Environment variables, add `MONGODB_URI` with the Atlas connection string.
7. Deploy. Check `https://weekly-todo-mern.netlify.app/api/health`; it should return `{"status":"ok"}`.

## Design decisions and trade-offs

- Figma versus the written spec. Where they differ, the app follows the spec's behavior and the Figma look. The home screen has a Monday to Sunday week strip rather than a rolling day list. A task has a single date and time plus an optional priority, not a start and end time. The Figma screens do not show the spec's expandable week cards, so an All Weeks section lists a card per week and expands to its tasks. Deletion is a swipe-left reveal with a trash action, as the spec's user flow describes.
- Weekly counts are computed on the server. The `weeks` endpoint groups tasks with a MongoDB aggregation using `$dateTrunc` with `startOfWeek: "monday"` and a `tz` parameter, so week boundaries match the user's local time instead of UTC. The client sends its own time zone.
- Optimistic UI. Marking a task completed or in progress and deleting a task update the screen immediately and roll back with an error message if the request fails. Creating and editing wait for the server response.
- One function, one app. The same `createApp()` runs locally and inside the Netlify Function, so there is no separate serverless code path to keep in sync. The cost is a database connection per warm function instance, which is acceptable at this scale.
- Search is a case-insensitive regular expression with the user's input escaped. It scans the collection, which is fine for a personal list but would need a text index for larger data.

## Possible improvements

- Authentication and per-user task lists.
- Pagination or cursor-based loading for long task lists.
- Offline support with a local cache and sync.
- A text index for search.
- Reminders or notifications for upcoming tasks.
