# MAXIM-S2 Frontend Specification

## 1. Project Overview

Build a web-based low-light image enhancement application powered by the pretrained MAXIM-S2 model.

### Main objective

Users must be able to:
1. Upload a low-light image.
2. Preview the original image.
3. Manually trigger image enhancement.
4. View the enhanced result.
5. Compare original and enhanced images.
6. Download the enhanced image.

### Technology stack

| Area | Technology |
|---|---|
| Framework | React + Vite |
| Language | JavaScript |
| Styling | Tailwind CSS v4 |
| UI components | shadcn/ui |
| Icons | lucide-react |
| Animation | Optional Motion library for subtle transitions |
| Backend | FastAPI |
| Model | Pretrained MAXIM-S2 |

Use dependencies only when they provide clear value. Prefer browser APIs and simple React code where sufficient.

## 2. Visual Direction: Darkroom

Create a dark, professional image-editing workspace with restrained amber accents. It should feel like a lightweight photo-editing tool, not a generic AI dashboard.

### Color palette

| Purpose | Color | Hex |
|---|---|---|
| Main background | Deep Slate | `#151B25` |
| Secondary background | Dark Slate | `#1E2937` |
| Canvas background | Near Black | `#0B0F16` |
| Elevated surface | Slate | `#273449` |
| Borders | Muted Slate | `#334155` |
| Primary accent | Amber | `#F59E0B` |
| Accent hover | Light Amber | `#FBBF24` |
| Primary text | Off White | `#F8FAFC` |
| Secondary text | Slate Gray | `#94A3B8` |
| Success | Green | `#22C55E` |
| Error | Red | `#EF4444` |

### Design rules

- Use dark surfaces with subtle borders.
- Reserve amber for primary actions and important highlights.
- Keep shadows soft and minimal.
- Use consistent rounded corners.
- Avoid excessive gradients, glowing effects, and decoration.
- Give the image canvas the most visual importance.
- Keep the control panel visually quieter than the image.

## 3. Typography

Use **Inter** as the primary font and **JetBrains Mono** for technical metadata.

| Element | Font | Weight |
|---|---|---|
| Application title | Inter | 600 |
| Section headings | Inter | 600 |
| Body text | Inter | 400 |
| Buttons | Inter | 500 |
| Image filename | Inter | 500 |
| Dimensions and processing time | JetBrains Mono | 400 |
| Technical labels | JetBrains Mono | 400 |

Suggested sizes:
- Application name: 18–20px
- Workspace heading: 20–24px
- Panel heading: 14–16px
- Body: 14px
- Supporting text: 12–13px
- Technical metadata: 11–12px

Keep typography compact and functional.

## 4. Application Layout

### Desktop

Use a dedicated editing workspace:
- Minimal top navigation with app name/logo and optional backend connection status.
- Large central image canvas.
- Right-side control panel.
- Canvas should occupy approximately 70–75% of workspace width; panel approximately 25–30%.
- Use available viewport height without forcing unnecessary scrolling.

### Tablet (768px–1023px)

- Retain the two-column layout where practical.
- Narrow the control panel and reduce spacing.
- Keep the canvas dominant.
- Ensure controls remain comfortably tappable.

### Mobile (below 768px)

Switch to a single-column layout:
1. Compact header.
2. Image canvas.
3. Image information.
4. Enhancement controls.
5. Result actions.

Requirements:
- Canvas uses full available width.
- Preserve image aspect ratio.
- Place controls below the canvas.
- Use full-width primary action buttons.
- Support touch comparison.
- Prevent horizontal overflow.
- Keep dialogs readable on small screens.

## 5. Image Canvas and States

### Empty

- Centered upload icon and short instruction.
- Browse Image button.
- Drag-and-drop support.
- Mention PNG, JPG, JPEG, and WEBP.
- Suggested copy: “Bring your low-light images into the light.” and “Drop an image here or browse your files.”

### Ready

- Display original image using `object-fit: contain`.
- Preserve aspect ratio; never crop merely to fill the canvas.
- Show image metadata in the control panel.
- Enable Enhance Image.

### Processing

- Keep the original image visible underneath.
- Show a centered loading overlay over the canvas.
- Use a spinner, subtle indeterminate animation, and “Enhancing your image...” status.
- Disable duplicate requests.
- Do not fabricate a percentage or claim model-stage progress.

### Completed

- Display the actual enhanced image.
- Enable Before/After comparison.
- Show completed status and measured client-side processing duration.
- Enable PNG download.

### Failed

- Preserve the original image.
- Display an inline error in the workspace.
- Provide Retry without requiring re-upload.
- Do not replace the original with a blank/error canvas.

## 6. Control Panel

### Image Information

Display:
- Filename.
- Original dimensions.
- File size.
- Current status.

### Enhancement

Before processing:
- Primary Enhance Image button.
- Brief explanation that MAXIM-S2 will process the image.

During processing:
- Disable the button and show an appropriate processing label.

After processing:
- Show Completed status and actual elapsed duration.

### Result Actions

Only show when an enhanced result exists:
- Download Enhanced Image.
- Upload Another Image / Reset.

Do not create brightness, contrast, saturation, strength, or other adjustment sliders. The current backend exposes one enhancement operation and does not support these controls.

## 7. Before/After Comparison

Implement a draggable comparison slider:
- Original image on the left.
- Enhanced image on the right.
- Vertical draggable divider.
- BEFORE and AFTER labels.
- Initial divider position around 50%.
- Support mouse, touch, and practical keyboard operation.

Both images must remain aligned and use the same display dimensions/aspect ratio. Use the actual source image and actual API response. Never simulate enhancement with CSS filters.

## 8. State Model

Use explicit states:
- `empty`: no image selected.
- `ready`: image selected and ready.
- `processing`: request in progress.
- `completed`: enhanced image received.
- `failed`: request failed.

Transitions:

```text
EMPTY -> READY -> PROCESSING -> COMPLETED
                         \----> FAILED -> PROCESSING (retry)

COMPLETED -> confirm reset -> EMPTY or READY
```

Requirements:
- Disable duplicate requests.
- Clear stale results when a new image is accepted.
- Preserve original image after failure.
- Clean up object URLs when replaced or unmounted.
- Measure duration from request start to response completion using a monotonic client-side timer where practical.
- Never display fabricated progress percentages.

### Reset behavior

- If there is no enhanced result, reset immediately.
- If an enhanced result exists, show a confirmation dialog before discarding it.
- Explain that the current result will be discarded.
- Provide Cancel and Discard.
- Cancel preserves the current image and result.

### Error cases

Handle:
- Unsupported format.
- Invalid image.
- Backend unavailable.
- Interrupted request.
- Server-side enhancement failure.
- Unexpected response content type or invalid image response.

Show concise user-facing messages. Log useful debugging detail without exposing raw stack traces to users.

## 9. Backend Integration

### Environment

Use `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Do not hardcode the API URL in multiple components. Provide `.env.example` and read the value through `import.meta.env`.

### Existing endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend root |
| GET | `/api/health` | Health/model status |
| POST | `/api/enhance` | Enhance uploaded image |

Before integration, inspect the existing FastAPI route to confirm:
- Exact multipart form field name.
- Exact health response structure.
- Error response format and status codes.
- Whether any upload-size restrictions exist.

Do not guess these details.

### Enhancement request

- Send `multipart/form-data` to `POST /api/enhance`.
- Use browser `FormData`.
- Do not manually set the multipart `Content-Type` header; the browser must add the boundary.
- Use the exact field name confirmed from backend source.

### Response

The current backend returns a PNG image:
1. Read response as a Blob.
2. Validate response status and, where appropriate, image content type.
3. Create an object URL.
4. Display the returned image.
5. Retain the Blob/object URL for comparison and download.
6. Download as PNG.

Keep all API communication in a dedicated service module.

### CORS

The backend was verified with Vite origins:
- `http://localhost:5173`
- `http://127.0.0.1:5173`

Do not change backend CORS or model code unless a reproducible integration issue requires it. If a backend change appears necessary, report the exact evidence and ask before changing it.

## 10. Suggested Project Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppHeader.jsx
│   │   │   └── WorkspaceLayout.jsx
│   │   ├── image/
│   │   │   ├── ImageCanvas.jsx
│   │   │   ├── ImageUploader.jsx
│   │   │   ├── ImageComparison.jsx
│   │   │   └── ProcessingOverlay.jsx
│   │   ├── panel/
│   │   │   ├── ImageInformation.jsx
│   │   │   ├── EnhancementPanel.jsx
│   │   │   └── ResultActions.jsx
│   │   └── common/
│   │       ├── StatusIndicator.jsx
│   │       ├── InlineError.jsx
│   │       └── ConfirmResetDialog.jsx
│   ├── hooks/
│   │   └── useImageEnhancement.js
│   ├── services/
│   │   └── maximApi.js
│   ├── utils/
│   │   └── imageUtils.js
│   ├── lib/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env
├── .env.example
├── package.json
└── vite.config.js
```

This is a suggested structure, not a requirement to create empty abstractions. Keep the implementation simple and readable.

## 11. Accessibility and Usability

- Use semantic HTML.
- Provide accessible names for icon-only buttons.
- Ensure sufficient text contrast.
- Use visible keyboard focus.
- Make drag-and-drop optional.
- Provide descriptive error messages.
- Make comparison usable with keyboard and touch.
- Respect reduced-motion preferences.
- Do not rely on color alone to communicate status.

## 12. Acceptance Criteria

### Upload
- [ ] Browse and drag/drop upload work.
- [ ] PNG, JPG, JPEG, and WEBP are supported.
- [ ] Original aspect ratio is preserved.
- [ ] Image metadata is displayed.

### Enhancement
- [ ] Enhance calls the real FastAPI endpoint.
- [ ] Centered canvas overlay appears during processing.
- [ ] Duplicate requests are prevented.
- [ ] Original remains visible while processing.
- [ ] Actual elapsed duration is displayed.

### Result
- [ ] Actual API output is displayed.
- [ ] Before/After comparison works.
- [ ] Comparison supports mouse and touch.
- [ ] Enhanced PNG can be downloaded.

### Error handling
- [ ] Backend and request errors are handled.
- [ ] Inline errors are displayed.
- [ ] Retry works without re-upload.
- [ ] Original image survives failure.

### Reset
- [ ] Confirmation appears before discarding an enhanced result.
- [ ] Cancel preserves the result.
- [ ] Discard resets correctly.

### Responsive
- [ ] Desktop, tablet, and mobile layouts work.
- [ ] No horizontal overflow.
- [ ] Controls remain usable at each breakpoint.

## 13. Non-negotiable Constraints

1. Build around the existing backend.
2. Do not modify model weights, inference, preprocessing, or postprocessing.
3. Do not implement fake enhancement.
4. Do not create controls the backend cannot support.
5. Keep API logic separate from UI.
6. Use beginner-readable JavaScript.
7. Avoid unnecessary dependencies.
8. Test against the real local backend.
9. Do not claim a feature is complete until it has been tested.

**Primary design principle: The image is the product. Everything else supports upload, enhancement, comparison, and download.**
