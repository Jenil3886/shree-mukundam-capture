# Shree Mukundam Capture website

The React site includes the public portfolio, photo stories and WhatsApp enquiry
pages. The Owner opens `/studio/login` and signs in with the same email and
password used for the private Studio. The portfolio opens in **Edit mode**.
Setup and password recovery open the private Studio and offer a return to the
portfolio editor after the password is saved.

## Run locally

Use Node.js 24.24.0. Copy `.env.example` to `.env` once and set
`VITE_API_BASE_URL=http://localhost:3001/api`. Set `VITE_STUDIO_URL=http://localhost:5181` for Studio links from the website.

```sh
npm ci
npm run dev
```

Open `http://localhost:5175`. Start the API from its own repository and
MongoDB separately. Browser requests go directly to port 3001. Use
`localhost` consistently for the website, Studio and API so local
credentialed requests stay same-site. Set the browser origins in the backend
environment to match the actual frontend URLs.

## Production

Run `npm run build` and serve `dist/` as a static site. Use the explicit route
rewrites below and preserve 404 responses for unknown paths.
Set `VITE_API_BASE_URL` to the dedicated HTTPS backend URL including `/api`
for the standalone public build. Set `VITE_STUDIO_URL` to the private Studio
origin and `VITE_PORTFOLIO_EDITOR_URL` to the Studio-hosted portfolio editor.
Use the [production template](.env.production.example) for build-time values.
Keep database, email and storage credentials in the backend environment.
`VITE_PUBLIC_SITE_URL` is an editor handoff target; the public root build ignores
it and always renders its enquiry form.
The Studio-hosted editor uses relative `/api` and shares the private Studio's
host-only session cookie. The public site keeps its own configured
`SITE_ORIGIN` for enquiry submission. See the backend repository's
`RENDER-SAME-ORIGIN.md` for the release configuration.

Photo placement IDs are derived from `src/data/photoPlacements.ts` and the
portfolio's stable story and photo IDs. Register new placements in the backend's
seed snapshot. The frontend owns bundled photos, and authentication, storage
credentials and saved placement metadata belong in the API.

Run `npm run format`, `npm run format:check`, `npm run lint`,
`npm run typecheck`, and `npm run build` to verify the frontend. Run
`npm run test:header-hover` with Chrome available for navigation, layout and
enquiry form reliability. The backend operations runbook covers availability,
monitoring, backup and release approval.

## Public search and release routing

See the [SEO audit and owner guide](SEO.md) before release.

`npm run build` prerenders the public routes into `dist`. The generated
`sitemap.xml`, `robots.txt` and directory index files share the same published
story list and canonical origin. Run `npm run test:seo` against the built output.
`npm run preview` serves the generated documents locally and returns HTTP 404
for missing pages. The authenticated `--base=/portfolio/` build remains an SPA
with noindex metadata and without a public sitemap.

### Render configuration to apply only with release approval

The site still publishes `dist`. The committed `render.yaml` records the intended
settings for the existing service; verify saved Dashboard settings separately.
Pin `NODE_VERSION=24.24.0` for Render builds. Replace the public service’s wildcard
`/* → /index.html` rewrite with these **Rewrite** rules. Root `/` uses
the generated `index.html`.

| Source                                 | Destination                                       |
| -------------------------------------- | ------------------------------------------------- |
| `/services/wedding-photography`        | `/services/wedding-photography/index.html`        |
| `/services/portrait-photography`       | `/services/portrait-photography/index.html`       |
| `/packages`                            | `/packages/index.html`                            |
| `/packages/shared`                     | `/packages/shared/index.html`                     |
| `/work`                                | `/work/index.html`                                |
| `/stories`                             | `/stories/index.html`                             |
| `/about`                               | `/about/index.html`                               |
| `/enquiry`                             | `/enquiry/index.html`                             |
| `/story/outdoor-portraits`             | `/story/outdoor-portraits/index.html`             |
| `/story/evening-pheras-udaipur`        | `/story/evening-pheras-udaipur/index.html`        |
| `/story/dawn-on-the-ghats`             | `/story/dawn-on-the-ghats/index.html`             |
| `/story/sunlit-courtyard-haldi`        | `/story/sunlit-courtyard-haldi/index.html`        |
| `/story/stone-courtyard-artisan`       | `/story/stone-courtyard-artisan/index.html`       |
| `/story/salt-flats-kutch`              | `/story/salt-flats-kutch/index.html`              |
| `/story/before-the-baraat-surat`       | `/story/before-the-baraat-surat/index.html`       |
| `/story/quiet-monasteries-spiti`       | `/story/quiet-monasteries-spiti/index.html`       |
| `/story/afternoon-colonnade-portraits` | `/story/afternoon-colonnade-portraits/index.html` |
| `/studio/login`                        | `/studio/login/index.html`                        |

Keep story rules explicit. A wildcard rewrite to a nonexistent story file can
return an empty 200 on the host. Add a corresponding rule when publishing a new
story, and verify unknown stories remain HTTP 404.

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
`/studio/login` on the public static service and across the Studio static service if the dashboard permits route headers. The emitted login and handoff
HTML also carry noindex metadata. The canonical Studio and private visual editor use the Studio static service’s
noindex headers and the backend’s authorization through `/api`.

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
