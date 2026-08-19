# Frontend

React application for uploading CVs, reviewing extracted data, and showing a redesigned profile view.

## Current Responsibilities

- Upload PDF files
- Show extraction progress and errors
- Render the redesigned profile layout
- Allow inline editing of name, summary, contact, skills, experience, and education
- Validate phone/date fields while editing
- Keep edits in memory and use them for PDF export
- Render the right-side profile visual with Lottie JSON
- Request the final PDF export from the backend
- Download the generated PDF file returned by the API

## Dependencies

- `react`
- `react-dom`
- `lottie-react`
- `lucide-react`
- `vitest`
- `jsdom`
- `@testing-library/react`
- `@testing-library/jest-dom`
- `@testing-library/user-event`

Install everything with:

```bash
npm install
```

## Visual Assets

Place UI assets in `frontend/public/assets/`.

Current animated profile asset:

- `Person - profile.json` for the right-side profile visual rendered with Lottie

Current icon source:

- `lucide-react` for section and contact icons in the profile preview

Current background asset:

- `background-page.png` for the page background

Current upload-state assets:

- `Scanner Animation.json` while the LLM is processing the CV
- `Document.json` when the extraction is ready

## Key Files

- `src/App.tsx` handles upload, parse, and PDF download flow
- `src/components/ProfilePreview.tsx` wraps the right-side panel in the app
- `src/components/ResumeLayout.tsx` renders the redesigned CV layout used by the preview
- `src/utils/cv.ts` contains normalization, inline editing helpers, sorting, and validation logic

## Run Locally

```bash
npm install
npm run dev
```

## Run Tests

```bash
npm run test
```

For a single non-watch run:

```bash
npm run test:run
```

For a frontend type-only verification:

```bash
.\node_modules\.bin\tsc.cmd --noEmit
```
