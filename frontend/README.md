# Frontend

React application for uploading CVs, reviewing extracted data, and showing a redesigned profile view.

## Planned Responsibilities

- Upload PDF files
- Show extraction progress and errors
- Render the redesigned profile layout
- Render the right-side profile visual with Lottie JSON
- Trigger PDF or image download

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
