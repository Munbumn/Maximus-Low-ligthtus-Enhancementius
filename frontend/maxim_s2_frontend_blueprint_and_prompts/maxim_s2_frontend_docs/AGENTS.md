# AGENTS.md

## Project mission

Build the frontend for a low-light image enhancement application powered by the existing pretrained MAXIM-S2 FastAPI backend.

The frontend is a client of the existing backend. The backend/model implementation is not part of the frontend task.

## Read before coding

1. `docs/FRONTEND_SPEC.md`
2. `docs/ARCHITECTURE.md`
3. `docs/DEVELOPMENT_PLAN.md`

These documents define the intended UI, behavior, architecture, and constraints. If code reality conflicts with a documented assumption, inspect the source and report the discrepancy rather than silently inventing behavior.

## Stack

- React + Vite
- JavaScript
- Tailwind CSS v4
- shadcn/ui
- lucide-react
- Native `fetch` unless a real need for another HTTP library is demonstrated

Use Motion only if it improves a meaningful transition. Keep dependencies lean.

## Critical constraints

- Do not modify `backend/model/`, model weights, inference, preprocessing, or postprocessing.
- Do not alter backend behavior just to make the frontend easier.
- Do not simulate enhancement with CSS filters, mock images, or placeholder API responses.
- Do not add unsupported image-adjustment controls such as brightness, contrast, saturation, or enhancement strength.
- Do not fabricate processing percentages or model progress.
- Do not claim tests passed unless they were actually run.
- Do not overwrite or delete existing user work.
- Inspect existing files before creating or replacing them.
- Keep JavaScript readable and beginner-friendly.
- Do not add unnecessary dependencies or abstractions.

## Backend integration rules

The known API endpoints are:
- `GET /`
- `GET /api/health`
- `POST /api/enhance`

The successful enhancement response is a PNG image. The backend has been tested with PNG, JPEG, and WEBP input. CORS was tested for `http://localhost:5173` and `http://127.0.0.1:5173`.

Before implementing the enhancement request, inspect `backend/app/main.py` and the relevant service to confirm the exact multipart field name, health response structure, error response format, and any upload restrictions. Do not guess.

Use `VITE_API_BASE_URL` from the Vite environment. Do not duplicate the backend URL across components. Use browser `FormData` and do not manually set its multipart `Content-Type` header.

## UI requirements

Follow the Darkroom visual direction:
- Deep slate backgrounds.
- Restrained amber primary accent.
- Inter for UI text.
- JetBrains Mono for technical metadata.
- Large central image canvas.
- Right-side control panel on desktop.
- Stacked canvas-first layout on mobile.

The processing state must show a centered loading overlay over the image canvas. Errors must be inline in the workspace. Confirm before discarding an enhanced result.

The original image must remain available if enhancement fails. The actual backend-returned PNG must be used for the enhanced preview and download.

## Code quality

- Keep network requests in a service module.
- Keep image workflow state in a focused hook or similarly clear state owner.
- Keep presentational components focused.
- Clean up object URLs.
- Prevent duplicate enhancement requests.
- Preserve aspect ratio and use `object-fit: contain` for image previews.
- Support mouse and touch for the comparison slider.
- Include accessible labels, focus states, and reduced-motion support.

## Workflow discipline

Work only on the currently requested phase.

Before editing:
1. Inspect the existing repository structure.
2. Identify existing files and avoid overwriting user work.
3. Check actual backend API source when integration is involved.
4. Summarize the intended changes briefly.

After editing:
1. Run relevant checks.
2. Report files created or changed.
3. Report commands and tests actually run.
4. Report any issues or assumptions.
5. Stop and wait for the user to review before starting the next phase.

Do not continue to another phase automatically.
