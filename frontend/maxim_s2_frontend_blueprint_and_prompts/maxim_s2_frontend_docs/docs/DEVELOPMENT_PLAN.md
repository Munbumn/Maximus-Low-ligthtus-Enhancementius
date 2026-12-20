# MAXIM-S2 Frontend Development Plan

## Development approach

Build in small, reviewable phases. Complete and verify one phase before moving to the next. Do not start a later phase until the user explicitly approves it.

## Phase 1: Project setup

### Goal
Create the React + Vite frontend foundation and establish the design system.

### Tasks
- Inspect the repository and current backend structure.
- Create `frontend/` without changing backend files.
- Scaffold React + Vite using JavaScript.
- Configure Tailwind CSS v4 correctly for the installed Vite setup.
- Initialize shadcn/ui using a compatible configuration.
- Add lucide-react.
- Configure the `@/` import alias if used.
- Create `.env.example` with `VITE_API_BASE_URL=http://localhost:8000`.
- Create a local `.env` only if appropriate; do not commit secrets.
- Set up Inter and JetBrains Mono typography.
- Define Darkroom design tokens and global styles.
- Create a minimal responsive application shell with header, workspace region, and placeholder canvas/control-panel areas.
- Confirm the frontend starts successfully.

### Acceptance criteria
- [ ] React + Vite runs.
- [ ] Tailwind CSS v4 styles render.
- [ ] shadcn/ui is initialized and at least one component can be imported.
- [ ] lucide-react works.
- [ ] Import alias resolves if configured.
- [ ] Design tokens and fonts are applied.
- [ ] Initial shell resembles the documented Darkroom direction.
- [ ] No backend/model files were modified.

### Stop condition
After reporting results and any required manual steps, stop and wait for user review.

## Phase 2: UI implementation

### Goal
Build the static interface and upload experience without connecting enhancement yet.

### Tasks
- Implement header and responsive workspace layout.
- Implement empty upload state with browse and drag/drop.
- Validate supported file types.
- Display original image preview while preserving aspect ratio.
- Display filename, dimensions, and file size.
- Implement control panel and placeholder enhancement action.
- Implement responsive desktop, tablet, and mobile layouts.

### Acceptance criteria
- [ ] Upload via browse works.
- [ ] Drag/drop works.
- [ ] Invalid formats are rejected with a clear message.
- [ ] Original preview and metadata are correct.
- [ ] Layout adapts without horizontal overflow.
- [ ] No fake enhanced result is shown.

### Stop condition
Report files, tests, and remaining work. Wait for approval.

## Phase 3: Backend integration

### Goal
Connect the frontend to the existing FastAPI service.

### Tasks
- Inspect backend route and service source to verify multipart field name, response behavior, health schema, errors, and upload limits.
- Implement `maximApi.js`.
- Read API base URL from `VITE_API_BASE_URL`.
- Add backend health status if useful.
- Call the real `/api/enhance` endpoint.
- Show centered processing overlay over the canvas.
- Prevent duplicate requests.
- Handle failures inline and preserve original preview.
- Implement retry without re-upload.

### Acceptance criteria
- [ ] Health check uses the real backend.
- [ ] Enhancement uses the real backend.
- [ ] Multipart field name matches backend source.
- [ ] Returned PNG is displayed.
- [ ] Errors are handled and original is preserved.
- [ ] No mock or CSS-generated enhancement is used.

### Stop condition
Report the exact API contract discovered and test results. Wait for approval.

## Phase 4: Comparison and result actions

### Goal
Complete the result workflow.

### Tasks
- Implement draggable Before/After comparison.
- Support mouse and touch.
- Add keyboard-accessible interaction where practical.
- Display measured request duration.
- Download actual enhanced PNG.
- Implement reset confirmation when an enhanced result exists.
- Clean up object URLs on replacement, reset, and unmount.

### Acceptance criteria
- [ ] Comparison uses actual original and enhanced images.
- [ ] Images remain aligned.
- [ ] Mouse and touch interaction work.
- [ ] Downloaded PNG is the API result.
- [ ] Cancel preserves the result.
- [ ] Discard resets correctly.
- [ ] No object URL leaks are apparent during repeated use.

### Stop condition
Report test results and wait for approval.

## Phase 5: Testing and refinement

### Goal
Verify the complete workflow and polish usability.

### Tasks
- Test valid PNG, JPG/JPEG, and WEBP.
- Test invalid and unsupported files.
- Test backend unavailable.
- Test server-side failure and interrupted requests where practical.
- Test retry.
- Test repeated uploads and reset.
- Test desktop, tablet, and mobile viewports.
- Test comparison with mouse, touch, and keyboard.
- Check accessibility basics and reduced-motion behavior.
- Fix only issues supported by reproducible evidence.

### Acceptance criteria
- [ ] All functional acceptance criteria in `FRONTEND_SPEC.md` pass.
- [ ] No horizontal overflow at target viewports.
- [ ] No known critical console errors.
- [ ] No unintended backend/model changes.
- [ ] Known limitations are documented.

### Stop condition
Provide a final implementation and test report. Do not deploy unless separately requested.
