# Shree Mukundam Capture website

The React site includes the public portfolio, photo stories and WhatsApp enquiry
pages. The Owner opens `/studio/login` and signs in with the same email and
password used for the private Studio. The portfolio opens in **Edit mode**.
Setup and password recovery open the private Studio and offer a return to the
portfolio editor after the password is saved.

## Run locally

Use Node.js 22.18 or newer and npm. Copy `.env.example` to `.env` and set
`VITE_API_BASE_URL` to the backend API URL, including `/api`, and
`VITE_STUDIO_URL` to the private Studio origin. Run the Express API separately
from the backend repository.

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
Set `VITE_STUDIO_URL` to the private Studio's HTTPS origin and set
`VITE_API_BASE_URL` in both apps to the same HTTPS API URL, including `/api`.
Use same-site custom domains and `SameSite=Lax` for reliable shared cookies.
Keep the frontend origin in sync with the API's `SITE_ORIGIN`. If the public
site proxies `/api`, forward only `/api/photos`, `/api/enquiries`, and the
portfolio session routes under `/api/studio`, and keep `/api/workspace` private
to the Studio origin. Cookies set on different proxy hosts are separate.

Photo placement IDs are derived from `src/data/photoPlacements.ts` and the
portfolio's stable story and photo IDs. Register new placements in the backend's
seed snapshot. The frontend owns bundled photos, and authentication, storage
credentials and saved placement metadata belong in the API.

Run `npm run format`, `npm run format:check`, `npm run lint`,
`npm run typecheck`, and `npm run build` to verify the frontend.
