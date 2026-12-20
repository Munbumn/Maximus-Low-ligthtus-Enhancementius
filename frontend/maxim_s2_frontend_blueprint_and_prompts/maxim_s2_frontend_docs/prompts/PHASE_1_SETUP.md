# Coding Agent Prompt: Phase 1 — Frontend Project Setup

You are working in the existing MAXIM-S2 project repository.

## Read first

Read these files before making changes:
- `docs/FRONTEND_SPEC.md`
- `docs/ARCHITECTURE.md`
- `docs/DEVELOPMENT_PLAN.md`
- `AGENTS.md`

Follow them as the project requirements.

## Goal

Set up the frontend foundation in a new `frontend/` directory using:
- React + Vite
- JavaScript (not TypeScript)
- Tailwind CSS v4
- shadcn/ui
- lucide-react

Establish the Darkroom design system and a minimal responsive application shell. Do not implement image upload or backend integration in this phase.

## Important repository context

The existing backend is already implemented and tested. It is located in `backend/` and contains the pretrained MAXIM-S2 integration.

Do not modify:
- `backend/model/`
- Model weights or SavedModel assets
- Inference, preprocessing, or postprocessing
- Existing backend API behavior

Do not move, rename, or delete existing files.

## Step 1: Inspect before editing

1. Inspect the repository root and existing files.
2. Confirm the current working directory.
3. Check whether a `frontend/` directory already exists.
4. If it exists, inspect it and preserve useful work. Do not scaffold over it.
5. Inspect the installed Node.js and npm versions.
6. Identify any repository-specific conventions that should be preserved.

If a required tool or version is missing, report it and stop rather than making unrelated system changes.

## Step 2: Scaffold the frontend

If no existing frontend is present:
1. Create `frontend/`.
2. Scaffold React + Vite using JavaScript.
3. Install and configure Tailwind CSS v4 using the correct current Vite integration.
4. Initialize shadcn/ui with a configuration compatible with Tailwind CSS v4.
5. Install `lucide-react`.
6. Configure the `@/` import alias consistently in Vite and JavaScript tooling if you choose to use it.
7. Keep dependencies minimal. Do not add Axios, React Router, state-management libraries, or animation libraries in this phase.

Do not assume older Tailwind v3 setup instructions apply. Verify the installed package versions and use their compatible configuration.

## Step 3: Environment configuration

Create:
- `frontend/.env.example`

With:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Do not add secrets. If creating `frontend/.env`, ensure it is ignored by Git. The frontend should read this variable later through `import.meta.env`.

## Step 4: Typography and design tokens

Implement the Darkroom visual foundation from `docs/FRONTEND_SPEC.md`.

Colors:
- Main background: `#151B25`
- Secondary background: `#1E2937`
- Canvas background: `#0B0F16`
- Elevated surface: `#273449`
- Border: `#334155`
- Amber accent: `#F59E0B`
- Amber hover: `#FBBF24`
- Primary text: `#F8FAFC`
- Secondary text: `#94A3B8`
- Success: `#22C55E`
- Error: `#EF4444`

Typography:
- Inter for interface text.
- JetBrains Mono for technical metadata.

Use a maintainable global CSS/token approach compatible with Tailwind CSS v4 and the initialized shadcn/ui theme. Avoid duplicating color literals throughout components.

## Step 5: Build a minimal application shell

Create a first-pass responsive shell:
- Minimal header with a temporary application title such as `MAXIM Studio`.
- Optional small model descriptor such as `Low-light image enhancement`.
- Main workspace region.
- Large empty canvas placeholder.
- Right-side control-panel placeholder on desktop.
- Single-column arrangement on mobile.

This is only a structural foundation. Do not implement:
- File upload behavior.
- Image preview workflow.
- Enhancement API calls.
- Fake processing.
- Before/After comparison.
- Download behavior.

Use lucide-react for any icons. Use shadcn/ui components only where they provide a clear benefit.

## Step 6: Verify

Run the relevant checks:
1. Install dependencies.
2. Run the Vite development server or build command.
3. Confirm Tailwind styles render.
4. Confirm at least one shadcn/ui component can be imported and rendered.
5. Confirm lucide-react icons render.
6. Confirm the `@/` alias works if configured.
7. Inspect the browser console if browser preview is available.
8. Check that the layout does not create horizontal overflow at desktop and mobile widths.

Do not claim a visual or runtime check was completed if you did not actually perform it.

## Expected report

When finished, report:
1. Files and folders created or changed.
2. Exact dependencies and versions installed.
3. Commands used to scaffold and run the project.
4. Tailwind v4 and shadcn/ui configuration choices.
5. Verification commands and actual results.
6. Any manual steps still required.
7. Confirmation that backend/model files were not modified.

Then STOP. Do not begin Phase 2 until the user reviews the result and explicitly asks to continue.
