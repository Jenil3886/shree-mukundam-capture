# Shree Mukundam Capture website

The React site includes the public portfolio, photo stories and WhatsApp enquiry
pages. Admins open `/studio/login` directly, follow their email link, then turn on
**Edit mode** to replace photos with desktop and mobile previews.

## Run locally

Use Node.js 22.18 or newer and npm. Copy `.env.example` to `.env` and set
`VITE_API_BASE_URL` to the backend API URL, including `/api`. Run the Express
API separately from the backend repository.

```sh
npm ci
npm run dev
```

Open `http://localhost:5175`. To use a different port, run
`npm run dev -- --port 5180` and change backend `SITE_ORIGIN` to the new browser
origin. Use `localhost` for both apps locally so the session cookie stays
same-site. The public site uses bundled photos when the API is unavailable.

## Production

Run `npm run build` and serve `dist/` as a static site. Configure the host's
SPA fallback to `index.html` so direct visits such as `/studio/login` work.
Set `VITE_API_BASE_URL` at build time to a path such as `/api` behind a reverse
proxy or an HTTPS API URL on a same-site subdomain. The production default is
`/api`. Keep the frontend origin in sync with the API's `SITE_ORIGIN`.

Photo placement IDs are derived from `src/data/photoPlacements.ts` and the
portfolio's stable story and photo IDs. Register new placements in the backend's
seed snapshot. The frontend owns bundled photos, and authentication, storage
credentials and saved placement metadata belong in the API.

Run `npm run format`, `npm run format:check`, `npm run lint`,
`npm run typecheck`, and `npm run build` to verify the frontend.
