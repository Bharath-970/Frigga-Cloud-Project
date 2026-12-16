# 001 — Incident validation review

## Source

Code0 review supplied by Bharath in the development conversation. The review is summarized below. Independent verification is tracked separately.

## Review

I reviewed `server/src/models/incident.js` together with the routes that consume it (`server/src/routes/incidents.js`) and the app-level error handler (`server/src/app.js`), since validation errors surface through all three.

### What's done well

**Schema validation**

- `title` is required, trimmed, and capped at 120 characters.
- `description` is trimmed, capped at 2000 characters, and defaults to an empty string.
- `priority` and `status` use Mongoose enums with defaults `medium` and `open`.
- Timestamps provide `createdAt` and `updatedAt`.

**Route-level guards**

- `router.param('id')` rejects non-ObjectId strings with 400 before database access.
- PATCH returns 404 for missing documents, and DELETE returns 204 on success.
- PATCH returns 400 when no editable fields are provided.
- `pickFields` whitelists fields and tolerates a missing or null body.

**App-level error handling**

- Invalid JSON returns 400 and oversized payloads return 413.
- Mongoose validation and cast errors return 400.
- Unexpected errors return 500 without exposing a stack to the client.

### Concerns

1. Generic validation messages hide the actual failing field. Route-level tests do not yet cover missing titles or invalid priority.
2. A PATCH containing only `title: null` passes the field-count check but fails schema validation with a generic message.
3. Status transitions are unrestricted. A stricter lifecycle might require open → investigating → resolved.
4. Routes rely on the shared error handler. The review suggests considering route-specific error shaping.

### Recommendations

- Return field-specific validation errors.
- Add route tests for missing titles, invalid priority/status and null titles.
- Enforce status transitions if the product requires them.
- Consider a minimum title length if the product requires more than one character.

## Independent assessment

- Confirmed the schema, ID guard, field whitelist and generic error response in the source.
- Field-specific errors and route-level validation tests are useful follow-ups.
- Express 5 forwards rejected async handlers to the shared error handler automatically. Separate try/catch blocks are unnecessary for the current routes.
- Status transitions and minimum title length are product decisions. No stricter rules were requested, so no change was made.
- A save hook alone would not enforce transitions for the current findByIdAndUpdate route. A transition rule would need update-path handling and concurrency consideration.
- Existing tests cover schema validation and invalid IDs. Live MongoDB CRUD verification remains outstanding.

## Outcome

Following the review, we added field-specific validation responses and validated incoming create/update fields before database writes. Priority and status now reject null values. Added route tests for missing titles, invalid enums, null titles and empty updates.

Verification: `npm test` passed 9/9 tests. These tests cover invalid requests without a live MongoDB connection. Successful CRUD persistence remains unverified. No status-transition restrictions were added.
