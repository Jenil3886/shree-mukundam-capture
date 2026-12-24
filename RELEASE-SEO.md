# Shree Capture release review

**Local production build · 24 December 2026 · https://shree-capture.onrender.com/**

## Decision

**NO-GO for public release today.** The local search and functional checks pass. The owner still needs to approve public media, stories, services, contacts and packages, confirm the real deployment settings and explicitly authorize release. The static output tested here intentionally points at a local API. Do not upload it. Resolve the mobile LCP misses below or explicitly accept the residual performance risk before scheduling a release.

### Measurements

Five sequential cold-context mobile Lighthouse 13.9.0 audits per page per build. The same five paths were visited in rotation, with no simultaneous Lighthouse processes. Each pair below is **median / worst**. Worse means lower for scores and higher for time and shift. Individual results, including raw observed LCP and transferred bytes, are in [release-performance.csv](release-performance.csv).

| Page | Build | Performance | SEO | LCP (s) | TBT (ms) | CLS |
|---|---|---|---|---|---|---|
| /work | before | 93 / 93 | 100 / 100 | 3.232 / 3.235 | 10 / 161 | 0.00122 / 0.00122 |
| /work | after | 94 / 93 | 100 / 100 | 3.154 / 3.157 | 1 / 93 | 0.00122 / 0.00122 |
| /stories | before | 96 / 91 | 100 / 100 | 2.570 / 3.158 | 12 / 185 | 0.00217 / 0.00330 |
| /stories | after | 96 / 93 | 100 / 100 | 2.708 / 3.162 | 2 / 49 | 0.00217 / 0.00330 |
| /story/outdoor-portraits | before | 99 / 96 | 100 / 100 | 2.114 / 2.714 | 8 / 28 | 0.00074 / 0.00074 |
| /story/outdoor-portraits | after | 98 / 97 | 100 / 100 | 2.485 / 2.631 | 0 / 18 | 0.00074 / 0.00074 |
| /story/evening-pheras-udaipur | before | 97 / 97 | 100 / 100 | 2.555 / 2.568 | 0 / 12 | 0.00157 / 0.00157 |
| /story/evening-pheras-udaipur | after | 97 / 97 | 100 / 100 | 2.555 / 2.557 | 0 / 0 | 0.00157 / 0.00157 |
| / | before | 99 / 99 | 100 / 100 | 2.033 / 2.048 | 0 / 45 | 0.00171 / 0.00171 |
| / | after | 99 / 99 | 100 / 100 | 1.959 / 1.974 | 13 / 64 | 0.00171 / 0.00171 |

The revised build met LCP ≤2.5 s on 10/25 runs versus 11/25 before, and performance ≥95 on 21/25 versus 20/25. Every run met SEO 100 and CLS <0.1. Portfolio remains the highest priority. Its median LCP improved by 78 ms but is still 654 ms over target. Stories and Outdoor Portraits had slower medians. The portrait story improved its worst LCP and transferred fewer bytes. The homepage met all stated lab targets on every revised run. These results do not demonstrate a consistent sitewide LCP improvement.

**Method and limits.** Production-mode Vite builds were copied to separate, fixed directories and served on the same loopback port. Chrome used a new isolated context per navigation and Lighthouse's simulated mobile throttling. No production API or Cloudinary requests were made. The 159-file manifest SHA-256 for the baseline was `45768951f0b98f3d77b8d6f5eebb41ae8c4679bfd76923f1c151227c7217e164`. The candidate was `01b62e0352e0f3d91ff1d10f0e94801532b5e5ddb8cec7f0aa7999ffdf0fdfc4` before and after measurement. A separate process changed the shared dist folder during the review. The audits used independent copies. A repeat build with the same loopback settings matched the candidate byte for byte before and after regression testing.

The timing columns in the CSV distinguish simulated LCP from Chrome's unthrottled navigation observations. The four observed phase durations should not be added to predict simulated LCP. For example, baseline Portfolio run 2 painted locally in 66 ms but simulated at 3.232 s. Five samples reveal variability but cannot prove a single cause for every outlier. TBT measures lab blocking and cannot establish field INP. No real-user metrics, cold hosting delays, live cache performance, ranking claims or provider-side social previews are available.

### Evidence and changes in this pass

- **Lead image discovery.** The LCP element was the lead photograph on the measured templates. The gallery index originally queued four module hints ahead of the hero, which appeared in the body. React and the template also emitted two hints for the wordmark. In scripts/prerender.ts the exact responsive high-priority image hint now precedes module discovery in the head. The redundant wordmark hint is removed. Both indexes now request the hero first after the document. The browser already coalesced logo requests, so no double transfer is attributed to that duplicate hint.
- **Image sizes.** On the portrait story the browser initially requested all seven secondary gallery images despite native lazy loading. Four half-row portraits used near-full-width size hints. src/data/photoPlacements.ts and src/components/Photo.tsx now size the bundled portrait pairs to their columns with crop allowance. The same original files, high-resolution viewer, landscape crops, lazy loading and remote placement sizing remain. Median image traffic fell from 563,778 to 389,274 bytes on that story, about 31%. Approved server replacements still use the backend's responsive variants. A local substitute verified replacement, alt text and decoding. A live replacement can still become a later LCP candidate.
- **Main thread and fonts.** Style and layout outweighed script evaluation in the baseline index traces. In src/styles.css the mobile gallery footer can defer offscreen work while reserving space. Tenor Sans stayed available. On the portrait story measured font traffic fell from 102,740 to 83,832 bytes. The index runs still fetched all three fonts. Portfolio median layout work moved from 267 to 239 ms and Stories from 317 to 208 ms. Photo.tsx also avoids an unused state update on each ordinary successful image load while retaining retry feedback. Worst TBT fell from 161 to 93 ms on Portfolio and 185 to 49 ms on Stories. Home worst TBT rose from 45 to 64 ms. The earlier single 635 ms Portfolio outlier did not recur in these baseline or candidate samples.
- **JavaScript and decoding.** Main JS moved from 98.22 to 98.26 kB gzip. The existing 503 kB minified PDF preview remains lazy and separate. No tracker or dependency was added. Two extra isolated trials per priority page for each of two alternatives are excluded from the fixed-build table. Low priority on the main script still gave Stories LCP up to 3.231 s and both outdoor story samples above 2.6 s. Synchronous lead decoding saw up to 293 ms blocking on Outdoor Portraits. Neither setting was retained. No deliberate hydration delay, reduced-quality photo or hidden gallery was used.
- **Remaining work.** Before an authorized rollout, compare the same pages on representative mobile hardware and a deployment-like test host with cleared media. Examine the 840-pixel wedding masthead, the critical font and script waterfall, image decode timing and the interval between bundled and replacement photos. Test whether equivalent-quality responsive formats improve results using side-by-side crop review. Recheck at least five runs per route from the same release artifact. When field samples exist, review mobile p75 LCP, INP and CLS separately.

### Final local verification

| Check | Result |
|---|---|
| npm run build, npm run typecheck, npm run lint, git diff --check | Passed. The existing PDF chunk warning remains |
| npm run test:seo | 3/3 passed. Added tests in tests/seo-regression.mjs for hero hint parity, branding, social metadata, logo accessibility and canonical redirects |
| Navigation, gallery and enquiry | Existing tests/header-hover-regression.mjs passed with Node test runner force-exit for shutdown. Includes desktop and mobile navigation, filtering, gallery swipe, keyboard focus, mocked failure, retry, saved event and intercepted contact clicks |
| Responsive and scroll | 17 pages × 320, 390, 768 and 1440 px widths passed with one H1, correct hydrated canonical, no horizontal overflow, decoded images and no page or hydration errors. In 12 warm scripted scroll checks across the three priority routes, the longest sampled frame interval was 28 ms. Footer contact focus worked in every case. Physical-device responsiveness remains unmeasured |
| Search inventory | 17 linked canonical URLs, unique titles and descriptions, static primary HTML, one H1, Shree Capture branding, matching Open Graph and Twitter titles, descriptions and images. Both Surat service pages link to the appropriate enquiry category |
| XML, robots and images | XML parser passed. robots.txt allows public crawling and points to the hosted sitemap. 16 image references across nine stories, 15 distinct image URLs. All listed images returned 200 and image MIME types. Referenced local assets and variants exist |
| HTTP | 17/17 clean document URLs returned 200. Directory and explicit index aliases returned 308 to the clean paths. A query-preserving redirect passed. Missing story, service, concept and ordinary unknown paths returned 404. Real host behavior remains unverified |
| Structured data | JSON parsed on all 17 pages. Organization, WebSite, ImageObject, service and breadcrumb or article placement, canonical origin, Surat area and image dimensions checked. External vocabulary validation and Google eligibility are separate |
| Indexing restrictions | No login, editor, enquiry query, quotation, API, CRM or preview URLs in XML. Login and shared shell returned noindex without a canonical. Local edit and error headers were noindex. Separate /portfolio/ editor build emitted no sitemap and used noindex. Search controls cannot establish access security |
| Search Console | A separate build with a dummy token exposed exactly one homepage verification tag and none on other documents. No dummy token in the candidate. No account access |

Only the five implementation and test files named above plus RELEASE-SEO.md and release-performance.csv were changed for this pass. Existing unrelated working tree changes were left intact. No CRM, backend, founder gate, live profile, production release or Git history changes.


## Owner approval checklist

An unchecked item is unconfirmed. The existing site and project records are evidence of what is configured. They do not independently establish rights, account ownership, availability or pricing.

- [ ] **Services.** Read /services/wedding-photography and /services/portrait-photography with the team. Confirm wedding stills, cinematic wedding films, portraits, pre-wedding and engagement portraits, including how family groups and ceremony coverage are handled. Confirm whether travel work is bookable or portfolio-only. Do not infer family or general event packages from examples in an enquiry field.
- [ ] **Service area.** Confirm Surat, Gujarat as the regular area for in-person shoots. Verify travel limits and charges privately. Gallery locations such as Ahmedabad and Udaipur describe individual projects and do not establish business locations.
- [ ] **Founders.** Confirm the public three-brother wording. Keep the development-only profiles, year, individual roles, quotations and portraits out of the release until expressly approved. The production approval function remains unset.
- [ ] **Contact sheet.** Confirm ownership, consent to publish, current routing and international formatting for Darshan Gajera +91 99041 13173 (primary and WhatsApp), Prince Gajera +91 83479 97413 and Jenil Gajera +91 63511 95084. Confirm shreemukundamcapture@gmail.com and the official [@shreemukundamcapture Instagram account](https://instagram.com/shreemukundamcapture). No messages or calls were sent.
- [ ] **Photographs.** Review all public files, bundled fallback images, remote replacements, hero and thumbnail crops, originals, responsive variants, captions, image sitemap and social cards. Record rights holder, approval date, permitted public uses, identifiable people and withdrawal procedure in a private register. Include guardian approval where needed. Strip location metadata as appropriate. A replaced photo can remain in static HTML, the sitemap, caches or social cards. Remove withdrawn assets from all layers before release.
- [ ] **Story accuracy.** Sign off each of the nine stories below. Confirm the photographer, event or setting, location, visual descriptions and permission to describe the scene. Resolve any disagreement between the bundled text and a remote replacement. No new photographs were added.
- [ ] **Packages.** Check catalogue visibility, coverage, deliverables, pricing if displayed, taxes, availability and delivery terms against approved current offers. Confirm that the public examples contain no personal quotations. Real package responses and private documents were not retrieved.
- [ ] **Social previews.** Review the [17-page title, description and image inventory](SEO-inventory.md). Check that each lead photo is approved for sharing and that important subjects survive a wide social crop. Platform-specific card rendering and cache refresh still need an authorized public URL.

| Story under /story/ | Review point |
|---|---|
| outdoor-portraits | Ahmedabad sequence, portrait subjects and captions |
| afternoon-colonnade-portraits | Same lead image as the main portrait sequence. Confirm the intended connection |
| stone-courtyard-artisan | Artisan, activity, location and permission |
| evening-pheras-udaipur | Ritual, location, participants and lighting note |
| sunlit-courtyard-haldi | Surat location and group photo consent |
| before-the-baraat-surat | Groom portrait, location and timing |
| dawn-on-the-ghats | Varanasi, timing and river viewpoint |
| salt-flats-kutch | Location and dusk description |
| quiet-monasteries-spiti | Location, access and subject accuracy |

## Google Search Console instructions for the owner

These steps require owner action and an approved public release. No Google account was opened or changed.

1. Sign in to [Search Console](https://search.google.com/search-console/) with the owner account. Open the property selector, choose **Add property**, then **URL prefix**. Enter exactly `https://shree-capture.onrender.com/` and continue.
2. Expand **HTML tag**. Copy just the value between quotes in the tag’s content attribute. In the public Render static site's build environment, create `VITE_GOOGLE_SITE_VERIFICATION` and paste that value without quotes or HTML. Set `VITE_SITE_URL=https://shree-capture.onrender.com`. This is a public verification token. Never use an account password or a private credential in a Vite variable.
3. With separate release approval, build and publish the public site. Open the homepage source while signed out and find a single verification meta tag in the head with the issued value. Select **Verify** in Search Console. Keep the token in future builds. See [Google's verification methods](https://support.google.com/webmasters/answer/9008080).
4. In **Indexing → Sitemaps**, enter `sitemap.xml` if the property prefix is shown, otherwise enter `https://shree-capture.onrender.com/sitemap.xml`. Submit once and check for success, last read and discovered pages. The same file contains image entries. There is no second sitemap to submit. See [Sitemaps report](https://support.google.com/webmasters/answer/7451001).
5. Use **URL inspection** for the homepage, both service URLs, /work, /stories, /story/outdoor-portraits, /about, /packages and /enquiry. Paste each complete HTTPS URL. Compare declared and Google-selected canonical, last crawl, indexing permission and fetched content. Select **Test live URL** and check the rendered page, images and crawl errors. Fix errors before choosing **Request indexing** for important new or changed pages. Do not submit logins, filtered URLs, shared documents or tokens. See [URL Inspection](https://support.google.com/webmasters/answer/9012289).
6. Review **Page indexing** weekly for submitted URLs. Investigate unexpected exclusions, duplicate canonicals, soft 404s and server failures. A successful live test does not guarantee indexing.
7. In **Performance → Search results**, compare the most recent complete 28 days with the previous 28. Select **Web**. Use **Query → Custom (regex) → Matches regex** with `(?i)shre+\s*capture` for brand variants. Repeat with **Doesn't match regex** for non-brand. Review clicks, impressions, CTR and average position by query and landing page. Segment by India and mobile when there is enough data. Anonymous queries can make totals differ. Record service enquiries separately.
8. Switch **Search type** to **Image**. Compare clicks and impressions by page and query for the same periods. Check the gallery landing pages, image URLs and indexability if discovery drops. Read mobile and desktop **Core Web Vitals** when field samples exist. See [Search performance](https://support.google.com/webmasters/answer/7576553) and [image sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps).

## Google Business Profile draft

Confirm in-person service eligibility and check Maps by name and phone for an existing record. Claim or request access to it before considering a new profile. Use [Business Profile](https://www.google.com/business/) with an owner-controlled account only after approval. Complete the verification method Google offers and retain evidence of genuine operations. No profile was created or edited.

| Field | Proposed value, pending owner check |
|---|---|
| Public name | Shree Capture |
| Primary | Photographer. Use Wedding photographer instead if weddings are the main business |
| Secondary | Wedding photographer if relevant and distinct from primary. Video production service only if offered and available in the local category picker |
| Area and address | Surat, Gujarat, India. Choose service-area operation if visiting clients. Hide a non-customer-facing base. Provide the genuine base privately if requested for verification. No virtual address or invented storefront |
| Website | https://shree-capture.onrender.com/ |
| Phone | +91 99041 13173 after confirming Darshan receives business calls. Add other numbers only with consent |
| Profile and hours | Use the Instagram URL above where supported. Add only confirmed customer-facing hours |
| Services | Wedding photography, portraits and cinematography. Add pre-wedding and engagement options after explicit scope review |

**Proposed description**  
Shree Capture is a photography and cinematography studio founded by three brothers serving Surat, Gujarat. We photograph weddings and portraits and make cinematic wedding films. We plan coverage with you around the people, places and ceremonies that matter to your family.

Use a clear square export of the official logo with safe margins. Choose a rights-cleared cover that reads well on mobile. Add a small varied set of true-to-life wedding and portrait photographs with permission for Maps. Use sharp JPEG or PNG images, no private client information and no promotional overlays. Check the actual crops. Review [profile representation rules](https://support.google.com/business/answer/3038177), [service area settings](https://support.google.com/business/answer/9157481) and [photo guidance](https://support.google.com/business/answer/6103862).

After delivery, use **Ask for reviews** to copy the profile review link. Invite all genuine customers consistently. Suggested message — “Thank you for choosing Shree Capture. Would you share an honest review of your experience? [link]” Never offer incentives or screen for positive feedback. Reply personally without disclosing event details. Take concerns to a private channel and ask permission before reusing any quote. See [Google review guidance](https://support.google.com/business/answer/3474122).

## Deployment gates

- [ ] Complete the approvals above. Obtain explicit authorization for release and separate approval for Google account work. Review the working tree so unrelated edits are not included accidentally.
- [ ] Set the real approved HTTPS API URL ending in /api, Studio link and editor origin. Confirm allowed origins, session restrictions and enquiry delivery. Do not use the lab build, loopback endpoints, example domains or a test verification value. Keep VITE_PUBLIC_SITE_URL unset for the standalone frontend. Keep the existing hosted origin for VITE_SITE_URL.
- [ ] Build the approved revision from a clean checkout with the correct environment. Re-run typecheck, lint, build, SEO and browser regressions and confirm that no review assets or private files are copied. Archive the exact release artifact and prior rollback revision. Never publish the editor build at the public root.
- [ ] Apply the [explicit routing table](README.md#render-configuration-to-apply-only-with-release-approval) only with release approval. Keep real 404s. Avoid a wildcard rewrite to the homepage. Preserve noindex headers for private shells and authorization on private data. Cache fingerprinted assets immutably and revalidate HTML, sitemap and robots.
- [ ] After authorized deployment, repeat anonymous GET, redirect and missing-route checks. Inspect canonicals, social images, live Cloudinary replacements and image XML. Validate representative released pages with [Schema.org](https://validator.schema.org/) and [Google Rich Results Test](https://search.google.com/test/rich-results). Check disposable authorized test links for access control, expiry and revocation outside search tools. Never paste client URLs into external validators.
- [ ] Confirm a permitted test enquiry reaches the team, review the real catalogue and contact destinations, and test keyboard, touch and slow mobile loading. Roll back if access controls, enquiries, media permissions or routes fail. Then complete verification and submit the sitemap. Monitor indexing, real-user speed and qualified leads.

