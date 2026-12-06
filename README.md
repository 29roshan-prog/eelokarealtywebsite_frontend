# Eeloka Realty — Frontend (React + Vite)

The public website and the admin panel, built as two separate pages:

- `/` → website (`index.html`, `src/site`)
- `/admin` → admin panel (`admin/index.html`, `src/admin`). It isn't linked from the website and has its own sign-in.

The API lives in a separate repo (`eeloka-backend`).

## Setup
```bash
npm install
npm run dev          # http://localhost:5173   and   http://localhost:5173/admin
```

Start the backend too (`npm run dev` in the backend repo, port 5000). In development Vite forwards `/api` and `/uploads` to `http://localhost:5000`, so no `.env` is needed.

## Production build
```bash
npm run build        # outputs dist/ (dist/index.html + dist/admin/index.html)
```

1. Copy `.env.example` to `.env` and set `VITE_API_URL` to the backend's address, e.g. `https://api.eeloka.com` (no trailing slash), **before** building.
2. In the backend's `.env`, add the website's domain to `CLIENT_URL`.
3. Configure your host so unknown paths fall back to the right page:
   - `/admin/*` → `/admin/index.html`
   - everything else → `/index.html`

   Vercel (`vercel.json`) and Netlify (`public/_redirects`) are already set up in this repo.
