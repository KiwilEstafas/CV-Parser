# CV Parser

A monorepo for a CV parser challenge built with a React frontend and a FastAPI backend.

## Goal

Upload a CV in PDF format, extract structured data, and present it in a redesigned profile layout that can be downloaded from the app.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: FastAPI + Pydantic
- PDF extraction target: PyMuPDF
- Deployment target: Vercel or Netlify for the frontend, Render or Railway for the backend

## Prerequisites

Install these tools before running the project:

- Node.js 20 or newer
- npm 10 or newer
- Python 3.11 or newer

## Dependencies

### Frontend

Current frontend dependencies:

- `lottie-react`
- `lucide-react`
- `react`
- `react-dom`
- `vite`
- `typescript`
- `@vitejs/plugin-react`
- `@types/react`
- `@types/react-dom`

Install them with:

```bash
cd frontend
npm install
```

### Backend

Current backend dependencies:

- `fastapi`
- `uvicorn[standard]`
- `pydantic`
- `python-multipart`
- `PyMuPDF` for PDF text extraction

Install them with:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

If you want to install the PDF parser manually first, the package command is:

```bash
pip install pymupdf
```

### Likely Next Dependencies

These are not part of the project yet, but are strong candidates for the next implementation steps:

- `axios` or native `fetch` only, for frontend API calls
- `react-router-dom`, if we split upload and results into separate routes
- `html2canvas` and `jspdf`, if we export the redesigned profile from the browser
- `pytest`, for backend parser tests
- `python-dotenv`, if we load environment variables from the backend

I would keep these out of the first install until we actually need them.

## Repository Structure

```text
.
|-- backend/
|   |-- app/
|   |   |-- api/
|   |   |   `-- routes/
|   |   |-- schemas/
|   |   `-- main.py
|   |-- requirements.txt
|   `-- README.md
|-- frontend/
|   |-- src/
|   |   |-- lib/
|   |   |-- types/
|   |   |-- styles/
|   |-- index.html
|   |-- package.json
|   |-- tsconfig.json
|   |-- vite.config.ts
|   `-- README.md
`-- .env.example
```

## First Milestone

The first commit establishes:

- Monorepo structure
- React app shell
- FastAPI app shell
- Shared environment variable example

## Local Development

### 1. Clone and prepare env vars

```bash
copy .env.example .env
```

Update the values as needed. For now, the most important one is:

- `VITE_API_BASE_URL=http://localhost:8000`

### 2. Run the frontend

In one terminal:

```bash
cd frontend
npm install
npm run dev
```

### 3. Run the backend

In a second terminal:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 4. Open the app

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`

## Installation Notes

- The current MVP is only `PDF only`.
- The profile visual on the right side now uses a Lottie animation rendered from `frontend/public/assets/Person - profile.json`.
- The frontend depends on `lottie-react` for animations and `lucide-react` for section/contact icons, so anyone running the UI should install frontend packages with `npm install` inside `frontend/`.
- `PyMuPDF` is installed with `pip install pymupdf`, but it is already included in `backend/requirements.txt`.
- If `PyMuPDF` gives installation issues on your machine, verify your Python version first.
- Do not commit `.env`, `.venv`, `node_modules`, or build output folders.
