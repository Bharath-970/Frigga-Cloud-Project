# CloudOps Desk

A small incident tracking dashboard for cloud operations teams. Report incidents, track their priority and status, and review the current workload.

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

Code0 was used for three reviews. The individual records are in [docs/code0-reviews](docs/code0-reviews/).

| Task | How it helped | Independent verification and outcome |
| --- | --- | --- |
| [Incident validation](docs/code0-reviews/001-incident-validation.md) | Flagged generic error messages and missing route tests. | Checked the schema and routes, added field messages and invalid-request tests. |
| [Client API errors](docs/code0-reviews/002-client-api-errors.md) | Flagged non-JSON responses and network failures. | Checked fetch body consumption, implemented a single-read parser and tested four cases. |
| [Test coverage](docs/code0-reviews/003-test-coverage.md) | Suggested testing the field whitelist. | Added a live MongoDB check for ignored fields and missing updates. |

The reviews were checked against the source before changes were made.

## Limitations

The application has no authentication or role-based access. It is intended for local demonstration. Status changes are unrestricted among the supported values.

## Implementation notes

See [the walkthrough](docs/implementation-walkthrough.md) for the request flow and explanation practice.
