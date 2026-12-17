# CloudOps Desk

CloudOps Desk is a MERN incident management dashboard for cloud operations teams. It lets users report, prioritize, update and resolve service incidents, with a dashboard overview and status and priority filters backed by MongoDB.

## Features

- Create, list, edit and delete incidents
- Filter by status and priority
- View incident counts by status
- Validate fields and display API errors
- Persist incidents in MongoDB

## Technologies

React, Vite, Node.js, Express, MongoDB, Mongoose, Supertest and the Node.js test runner.

## Architecture

React calls the Express API through `client/src/api.js`. Express routes validate incident fields and use Mongoose to access MongoDB. During development, Vite proxies `/api` to the backend.

## Setup

Requirements: Node.js 24 and a running MongoDB instance or a MongoDB connection URI.

```bash
npm install
cp .env.example .env
```

Set `MONGODB_URI` in `.env` to your database URI. The example uses a local MongoDB server on port 27017. Keep credentials out of Git.

## Run

Start the backend in one terminal.

```bash
npm start
```

Start the frontend in another terminal.

```bash
npm run client
```

Open http://localhost:5174. The API listens on port 5001 by default.

## Tests

```bash
npm test
npm run test:client
npm run build
```

For a real MongoDB lifecycle test, set `MONGODB_TEST_URI` to a test server URI and run `npm run test:integration`. This test creates and removes a uniquely named temporary database. Use a database account permitted to create and drop test databases.

## Screenshots

![Dashboard with sample incidents](docs/screenshots/dashboard.jpg)

![Incident form](docs/screenshots/incident-form.jpg)

## AI development experience

Code0 supported three read-only reviews covering incident validation, frontend API errors and test coverage. The findings were checked against the source and tests before changes were made.

See [CODE0.md](CODE0.md) for the tasks, feedback, independent verification and outcomes. The [detailed review records](docs/code0-reviews/) are also available.

## Limitations

The application has no authentication or role-based access. It is intended for local demonstration. Status changes are unrestricted among the supported values.

## Future plan

- Add authentication and role-based access for responders and administrators.
- Add server-side pagination, search and filtering for larger incident histories.
- Introduce an incident activity log with timestamps and ownership.
- Expand automated browser tests for create, edit, filter and delete workflows.
- Configure a production deployment with environment-based secrets, monitoring and backups.

These are planned improvements. The current version is intended for local demonstration.

## Implementation notes

See [the walkthrough](docs/implementation-walkthrough.md) for the request flow and explanation practice.
