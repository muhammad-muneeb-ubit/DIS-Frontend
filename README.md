# DIS Frontend

React, Vite, and Tailwind dashboard for the Document Intelligence System.

## Run locally

1. Start the FastAPI backend at `http://localhost:8000`.
2. From this directory, install dependencies and start Vite:

   ```powershell
   npm install
   npm run dev
   ```

Vite proxies `/api` requests to the backend, so local development does not require CORS configuration. Configure `VITE_API_PROXY_TARGET` in `.env` if the backend runs elsewhere.

## Environment

- `VITE_API_BASE_URL`: Axios API base URL. Defaults to `/api` for the Vite development proxy.
- `VITE_API_PROXY_TARGET`: Backend URL for the Vite development proxy. Defaults to `http://localhost:8000`.

For deployments outside Vite's development server, set `VITE_API_BASE_URL` to the backend's public URL and configure that backend to allow the frontend origin.

## Backend contract status

- `POST /documents/upload` exists and is integrated.
- `GET /documents/{document_id}` is described in the frontend API contract but is not currently implemented by the checked-in FastAPI app. Real document detail loading and processing polling need that endpoint.
- A documents-list endpoint is not implemented. The dashboard's sample rows are explicitly marked as preview data, and the All Documents page explains that live listing is unavailable rather than showing samples as backend records.
- The current processing pipeline saves classification fields only; the optional `aiOutput` summary/structured/Markdown fields are rendered when a backend response provides them.

The backend currently limits PDF, DOCX, and XLSX uploads to 10 MB each, despite the 20 MB initial limit in the frontend brief. The upload validator uses the stricter existing backend limit.
