# Frontend Architecture

## 1. Scope

This document describes the frontend structure and data flow for the MAXIM-S2 image enhancement application. The frontend consumes the existing FastAPI backend. It does not own model inference or image enhancement logic.

## 2. High-level architecture

```text
React UI
  |
  +-- App / Workspace layout
  |     |
  |     +-- ImageCanvas
  |     |     +-- ImageUploader (empty state)
  |     |     +-- ProcessingOverlay
  |     |     +-- ImageComparison (completed state)
  |     |
  |     +-- ControlPanel
  |           +-- ImageInformation
  |           +-- EnhancementPanel
  |           +-- ResultActions
  |           +-- InlineError
  |
  +-- useImageEnhancement hook
  |     +-- selected file and original preview
  |     +-- processing state and duration
  |     +-- enhanced result
  |     +-- retry/reset behavior
  |
  +-- maximApi service
        +-- health check
        +-- enhance image request
        |
        v
     FastAPI backend
        +-- GET /
        +-- GET /api/health
        +-- POST /api/enhance
        |
        v
     Existing MAXIM-S2 service/model
```

## 3. Separation of responsibilities

### UI components

Components should primarily render props and forward user actions through callbacks. Avoid placing raw fetch logic in presentational components.

### Hook: `useImageEnhancement`

Own the image workflow and state transitions. Suggested responsibilities:
- Accept and validate a selected file.
- Create and clean up the original preview URL.
- Trigger enhancement through the API service.
- Prevent duplicate requests.
- Record request duration.
- Store enhanced Blob and preview URL.
- Preserve original image on failure.
- Retry the last selected file.
- Reset state and clean up URLs.

Keep the hook readable. It is acceptable to use a reducer if it makes transitions clearer, but do not introduce state-management libraries for this small workflow.

### Service: `maximApi.js`

Own network communication:
- Read `VITE_API_BASE_URL`.
- Expose a health-check function.
- Expose an enhancement function.
- Build `FormData` using the exact multipart field name confirmed from the FastAPI route.
- Parse non-success responses safely.
- Return the response Blob or a clear error.

Do not set the multipart `Content-Type` header manually.

### Utilities

`imageUtils.js` may contain small pure helpers:
- File type validation.
- Human-readable file size.
- Image dimension extraction.
- Safe filename generation for PNG downloads.

Do not place React state or network calls in utilities.

## 4. Suggested data model

A practical hook interface could expose:

```js
{
  status,              // empty | ready | processing | completed | failed
  originalFile,
  originalUrl,
  imageMetadata,
  enhancedBlob,
  enhancedUrl,
  processingDurationMs,
  error,
  selectFile(file),
  enhance(),
  retry(),
  reset()
}
```

This is an architectural suggestion. Adapt it if the implementation is simpler, but preserve the explicit workflow states.

## 5. State transition rules

| Current state | Event | Next state | Required behavior |
|---|---|---|---|
| empty | valid file selected | ready | Create original preview and metadata |
| empty | invalid file selected | empty | Show validation error |
| ready | enhance | processing | Start timer and API request |
| processing | success | completed | Store returned PNG and duration |
| processing | failure | failed | Preserve original and show inline error |
| failed | retry | processing | Reuse selected file |
| ready | reset | empty | Clear selected image |
| completed | reset requested | confirmation pending | Preserve current result until decision |
| confirmation pending | cancel | completed | Keep image and result |
| confirmation pending | discard | empty | Clean up URLs and clear state |

A newly accepted image should clear any stale enhanced result. If replacing a completed result would discard work, ask for confirmation before accepting the replacement.

## 6. API contract verification

The frontend must inspect the existing backend source before implementing the request. Confirm:
- Multipart field name expected by `/api/enhance`.
- Exact response content type.
- Error status codes and response body shape.
- Health response schema.
- Any file size restrictions.

Known project facts:
- `GET /` exists.
- `GET /api/health` exists.
- `POST /api/enhance` exists.
- Successful enhancement returns PNG.
- The backend was tested with PNG, JPEG, and WEBP.
- CORS was tested for `localhost:5173` and `127.0.0.1:5173`.

Do not infer unverified response fields or limits.

## 7. Object URL lifecycle

The original preview and enhanced preview may use `URL.createObjectURL`.

Rules:
- Revoke an old original URL when replacing the file.
- Revoke an old enhanced URL when replacing the result.
- Revoke all owned URLs when resetting or unmounting.
- Do not revoke a URL while an image component still needs it.
- Keep the enhanced Blob if needed for download, rather than relying only on the preview URL.

## 8. Processing duration

Measure elapsed client-side time from immediately before the enhancement request until the response has been received and validated. Display it as client-observed processing time, not as pure model inference time.

Do not display a percentage unless the backend later provides real progress events.

## 9. Error handling

Translate expected errors into concise messages:
- Unsupported type: explain accepted image formats.
- Invalid image: ask the user to choose a valid image.
- Backend unreachable: explain that the enhancement service cannot be reached.
- Request interrupted: explain that the request was interrupted and offer retry.
- Server failure: explain that enhancement failed and offer retry.
- Invalid response: explain that the server returned an unreadable result.

Preserve the original file and preview after enhancement failures.

## 10. Responsive component behavior

- Desktop: canvas and control panel side by side.
- Tablet: compact two-column layout where practical.
- Mobile: canvas first, controls below.
- Comparison slider must support touch and avoid page-scroll interference while dragging.
- Dialogs and controls must fit narrow viewports.

## 11. Dependency policy

Required:
- React and Vite.
- Tailwind CSS v4.
- shadcn/ui components as needed.
- lucide-react.

Optional:
- Motion only for subtle, purposeful transitions.

Avoid adding Axios, React Router, global state libraries, or a comparison-slider package unless the implementation demonstrates a concrete need. Native `fetch` is sufficient for the current API.
