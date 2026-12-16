# CloudOps Desk — implementation walkthrough

## Request flow

The React form collects incident fields. The API helper sends JSON to Express. The route checks the fields and uses the Mongoose model to read or write MongoDB. Express returns JSON and React updates its state to render the result.

During development Vite serves the frontend on port 5174 and proxies /api requests to the backend on port 5001.

## Backend

- `server/src/server.js` loads environment variables, connects to MongoDB, and starts the HTTP listener. Startup fails if the connection fails.
- `server/src/app.js` configures CORS, JSON parsing, routes and shared error handling. Separating app creation from listening lets Supertest exercise the app.
- `server/src/models/incident.js` defines stored fields, defaults, validation and timestamps.
- `server/src/routes/incidents.js` lists, creates, updates and deletes incidents. It checks IDs and whitelists editable fields. Updates validate supplied fields and use Mongoose update validators.
- `server/src/app.test.js` tests health, invalid JSON, invalid IDs and invalid incident fields. These tests do not prove successful database writes.

## Frontend

- `client/src/main.jsx` mounts React in the HTML root element.
- `client/src/App.jsx` owns incident data, filters, loading/error state and the active form. It fetches on mount and updates state after successful API calls.
- `client/src/api.js` centralizes fetch calls and turns error responses into messages.
- `client/src/components/IncidentForm.jsx` keeps input values in local state and passes them to the save handler.
- `client/src/components/IncidentList.jsx` renders incidents and invokes edit/delete callbacks.
- `client/src/styles.css` styles the responsive layout.
- `vite.config.js` configures the development server and API proxy.

## Practice explaining

1. Trace a new incident from the title input through the POST request to MongoDB and back.
2. Explain why server validation is needed even with a required HTML input.
3. Explain how PATCH rejects invalid IDs and how the UI receives errors.
4. Explain why React state updates use a new array after create, edit or delete.
5. Demonstrate a successful database operation and an invalid request once a database is configured.

## Verification status

Production frontend build and nine backend tests passed. Live MongoDB lifecycle integration passed. Browser creation and editing were verified. The temporary browser test incident was removed. The API port was changed to 5001 because macOS AirPlay occupied 5000.

## Example: reporting an incident

1. Clicking Report incident sets the active form to `new` in App.
2. IncidentForm stores each input change in its local `form` state.
3. Submitting prevents the browser's default form navigation and calls `onSave`.
4. App calls `incidentApi.create`, which sends a POST with JSON.
5. Express parses the JSON. The incident route picks allowed fields and validates them with Mongoose.
6. Mongoose writes the incident to MongoDB. The API returns the saved document with status 201.
7. App prepends the returned document to its incident array and closes the form. React renders the updated list and counts.

## Example: an invalid title

The API checks the title even when the browser has already checked the input. A client can call the API directly. Mongoose produces a validation error, and the shared Express error handler returns a 400 with field messages. The API helper reads the response body once, parses JSON, and turns field messages into an Error that App displays. It also handles network failures and non-JSON errors.

## Example: editing and deleting

Editing passes the selected incident into the form. Saving sends a PATCH to its ID. The backend validates the ID and provided fields, then updates the document. App replaces the matching item in state with the returned document.

Deleting asks for confirmation and sends a DELETE request. A successful 204 response has no JSON body. App removes the matching item from its array.

## Important trade-offs

- The frontend filters the loaded list locally. This is simple for a small dashboard; large datasets would benefit from server-side filtering and pagination.
- The API uses a field whitelist to avoid accepting arbitrary document fields.
- The application has no authentication. A production deployment would need access controls and additional operational safeguards.
- Integration tests use a randomly named temporary database and remove it afterward. Only run them against a MongoDB server where you have permission to create and drop databases.

## Client error handling practice

Explain why a response body should be read once, how a 204 differs from a JSON response, and what the user sees when the API is unreachable. Client helper tests live in `client/test/api.test.cjs`.
