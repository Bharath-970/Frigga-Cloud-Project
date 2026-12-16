# 002 — Frontend API error handling

## Task

Asked Code0 to review `client/src/api.js` for network and non-JSON error handling, with no edits or commands.

## Code0 feedback

Code0 identified unhandled network failures, JSON parsing of non-JSON responses, missing status fallbacks and optional timeout support.

## Independent verification

The old helper called `response.json()` unconditionally for non-204 responses. A plain-text 403 would therefore fail during parsing. The suggested fallback of calling `response.text()` after a failed `response.json()` would also fail because the body has already been consumed. We chose to read the body once and parse it.

## Changes and tests

Added a user-facing network error, safe JSON parsing and an HTTP status fallback. Preserved field messages and 204 handling. Added four client helper tests in `client/test/api.test.cjs`.

`npm run test:client` passed 4/4 and `npm run build` passed. Request timeouts remain a possible future improvement.
