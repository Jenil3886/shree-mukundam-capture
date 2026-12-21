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

## Public search and release routing

`npm run build` prerenders the public routes into `dist`. The generated
`sitemap.xml`, `robots.txt` and directory index files share the same published
story list and canonical origin. Run `npm run test:seo` against the built output.
`npm run preview` serves the generated documents locally and returns HTTP 404
for missing pages. The authenticated `--base=/portfolio/` build remains an SPA
with noindex metadata and without a public sitemap.

### Render configuration to apply only with release approval

The site still publishes `dist`. Replace the public service’s wildcard
`/* → /index.html` rewrite with these **Rewrite** rules. Root `/` uses
the generated `index.html`.

| Source | Destination |
| --- | --- |
| `/work` | `/work/index.html` |
| `/stories` | `/stories/index.html` |
| `/about` | `/about/index.html` |
| `/enquiry` | `/enquiry/index.html` |
| `/story/:slug` | `/story/:slug/index.html` |
| `/studio/login` | `/studio/login/index.html` |

Render serves existing files before rewriting (see [Render's rules documentation](https://render.com/docs/redirects-rewrites)).
Check both slash variants and the literal index URL after deployment. The
generated HTML publishes the clean, slashless canonical on all copies. Verify
that an invalid story and a random unknown path return HTTP 404. Render can
serve its native error response there. The build also includes `404.html` for
static hosts that support a branded 404 document. Do not rewrite missing URLs
to the homepage or serve the branded error page with a 200 response.

Keep `index.html`, route documents, `robots.txt`, `sitemap.xml` and
`build-info.json` revalidatable. Apply long-lived immutable caching only to
fingerprinted files in `/assets/*`. Add `X-Robots-Tag: noindex, nofollow` at
`/studio/login` on the public static service and across the legacy Studio
handoff if the dashboard permits route headers. The emitted login and handoff
HTML also carry noindex metadata. The canonical Studio and hosted visual
editor retain their backend response headers and authentication.

### Search Console, Bing and Business Profile

- Confirm the canonical HTTPS origin before release. Set `VITE_SITE_URL` only
  if the public origin differs from `https://shree-capture.onrender.com`.
- Use a Search Console URL-prefix property and Bing Webmaster Tools for that
  origin. For HTML tag verification, set `VITE_GOOGLE_SITE_VERIFICATION` or
  `VITE_BING_SITE_VERIFICATION` to the issued tag's **content value** and
  rebuild. For a domain property, follow the provider's DNS verification steps.
- After an approved deployment, inspect `/sitemap.xml`, submit it in both
  webmaster tools, and use URL inspection for the homepage, a story page and
  the private login.
- Add the canonical site link to the studio’s verified Google Business
  Profile if one exists. Confirm the studio’s real service areas, profile link,
  public contact details and any publishable business address before editing
  local listings or adding an address to structured data. Story locations
  describe past work.
- For portfolio replacements, continue to supply descriptive alt text in
  Studio’s existing upload field. Public galleries pick up the stored alt text
  and Cloudinary variants. The prerender and social cards use the bundled
  editorial photographs, so a social-card change is a public-site rebuild.
