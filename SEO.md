# Shree Capture organic search and enquiry plan

**Local release candidate · 24 December 2026**  
The configured public origin is https://shree-capture.onrender.com. The site, API, Google accounts and social profiles were not accessed in production. No release or account change was made. This audit measures local output. It cannot establish existing index coverage, rankings, Maps presence, real-user speed, contact ownership, photo rights or lead volume.

## Release decisions

1. Review the two service pages, all gallery notes, contact information and permissions. Confirm the existing portfolio is genuine and licensed for public search and social previews. Verify the source and location of each photo, particularly the overlapping Ahmedabad portraits. Remove unapproved files from public assets as well as HTML, sitemap and social cards before release. The public directory is directly downloadable even for files with no inbound links. Never upload private work to a public placement.
2. Confirm that wedding film coverage, engagement and pre-wedding portraits are bookable as described. Existing wedding, portrait and travel collections, About, Enquiry and its previous metadata are the basis for the service copy. The owner confirms cinematography and Surat. No independent confirmation of individual shoots, availability or delivery terms was possible. The review-only founding year, named profiles and new artwork remain gated.
3. For a separately approved release, set the public HTTPS API base and correct allowed frontend origin in the backend configuration. Keep local API values out of release settings. Leave VITE_PUBLIC_SITE_URL unset on the standalone site so the enquiry form renders there. Confirm VITE_SITE_URL matches the public origin above. Publish only the public root build, following [the route table](README.md#render-configuration-to-apply-only-with-release-approval). Remove any global SPA fallback. Confirm slashless requests resolve to the intended HTML, index and slash variants consolidate without chains, and unknown stories really return 404. Check the actual host before announcing links.
4. Verify the gallery after remote replacements load. With owner approval test a real enquiry, its acknowledgement and receipt, then a manual WhatsApp handoff. Separately check the public package catalogue and a disposable test share on an authorized environment. Never put a real token in a search tool.
5. Only after approval, verify Search Console and establish or correct the Business Profile. Keep a monthly record of qualified enquiries by service.

## Audit and changes

| Evidence | Before | Local result |
|---|---|---|
| Public documents | 15 prerendered, 15 distinct titles and descriptions, one H1 each | 17 of each, including two services. All reachable by anchors from home |
| Brand and geography | Home title featured India and travel, schema claimed nationwide coverage | Shree Capture, three founding brothers, photography and cinematography serving Surat, Gujarat. Historical locations remain project context |
| Commercial paths | Category filters, packages and contact | Home, Portfolio and Stories link to service pages. Story notes link to the relevant service or travel work. Each service links to related projects, FAQs, packages and a preselected enquiry |
| Editorial overlap | Portfolio and Stories largely shared the same card content. Eight of nine stories had a single gallery frame | Stories now previews a photographic observation. Nine stories add composition or planning notes. The colonnade study points to the full sequence. No new events or client facts |
| Images | Responsive WebP and native lazy loading, generic 1500 × 1000 attributes, one incorrect artisan description, no image sitemap | Measured asset dimensions, corrected subject descriptions, visible lead caption, image dimensions in social and structured data, 16 gallery references across nine story URLs, 15 distinct images |
| Crawler controls | Canonicals, robots, noindex and XML generation already present. Release notes also suggested a conflicting wildcard rewrite and omitted package paths | Explicit host instructions, extra preview header on shared packages, loopback canonical guard and image XML extension |
| Rendering | Route CSS for packages and enquiries depended on the JS import | Prerender includes route CSS following global styles. High priority for lead images and lower priority for secondary viewer thumbnails |
| Trust and conversion | Direct phone, WhatsApp, Instagram, email and working form states in source | Same fields and submission contract, clearer contact and quote guidance, fixed-name browser events without a collector |

**Indexing boundary.** The root robots.txt allows crawling and points to /sitemap.xml. The public allowlist includes the six original top-level pages, two services and nine stories. Filters, edit flags, hash tokens, login, quotations, previews, API and CRM paths are absent. Filter and enquiry variants use the base canonical. Login, shared-package shell and errors carry noindex without canonicals. Preview also sets noindex on edit requests. A static host can return ordinary public HTML for query variants before client-side noindex takes effect. It must never embed private data there. Keep private responses authenticated or protected by their existing capability checks. Robots directives cannot secure documents or guarantee that a leaked URL disappears.

The sibling backend owns sessions, public photo replacements, package data, enquiries and protected documents. Its hostedFrontends.ts sets a separate restrictive robots policy and noindex headers, and quotation routes set indexing restrictions. The /portfolio/ editor build skips public prerendering. No backend or Studio changes were made for this work. Inspect authorization, expiry, revocation and response headers on an approved test host before release. The local crawl cannot prove production privacy.

**Structured data.** Organization with a stable #studio ID, existing logo, telephone, contacts, email and Instagram, plus WebSite, ImageObject, Service on home and service pages, BreadcrumbList below home and Article on stories. The service area is Surat within Gujarat. Use Organization and Service while the business has no confirmed public premises. Google’s [LocalBusiness documentation](https://developers.google.com/search/docs/appearance/structured-data/local-business) requires an address for that feature. Avoid ProfessionalService, invented addresses, rating/price claims and VideoObject until a genuine, publicly watchable film and its metadata exist. No FAQ rich-result claim. Local assertions parse JSON and check graph types, links, image values and service location. No external validator received unreleased HTML. With release approval, validate representative URLs at [Schema.org](https://validator.schema.org/) and [Google Rich Results Test](https://search.google.com/test/rich-results). Vocabulary validity, feature eligibility and actual display are different outcomes.

**Photography workflow.** Keep stable existing filenames and Cloudinary IDs. For new cleared work use descriptive names such as courtyard-haldi-marigolds.webp, accurate subject and action alt text, separate captions for context, and empty alt for decoration. Check dimensions, responsive sizes, image quality at full screen and mobile cropping. Keep original files private and strip GPS from exports. The backend Cloudinary adapter already requests limited widths up to 1920 with automatic quality and format. Saved revisions replace bundled content after load. Social previews and sitemap still use static assets. Coordinate replacements and withdrawals across both layers. Rebuild after changes, inspect the actual image response and check [image sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps). Never sweep an entire Cloudinary account into XML.

## Search intent and page ownership

A qualitative review of Surat service results found combinations of wedding coverage, films, pricing and engagement options at [Kenit Patel Photography](https://kenitpatel.com/wedding-photography-surat), wedding package comparisons at [Aradhana](https://www.aradhanavideosolution.com/) and distinct wedding and portrait services at [Venner](https://www.vennerphoto.com/). These examples inform the language clients encounter. They establish neither search volume nor Shree Capture's offerings. Prioritize enquiries over generic traffic.

| Priority and intent | Destination | Visitor action |
|---|---|---|
| High · Shree Capture, Shre Capture, studio, photography or cinematography plus Surat | / | Confirm identity, view work, choose a service |
| High · photography studio, professional photographer, best studio in Surat, near me | / and consistent Maps profile | Evaluate work and contact the team. No self-awarded “best” claims |
| High · wedding photographer, best wedding photographer, wedding photography Surat, cinematic wedding videography | /services/wedding-photography | Review real examples and ask about dates and film |
| High · photography packages, wedding quotation or cost in Surat | /packages | Compare coverage, request an individual quote |
| High · portrait photographer, pre-wedding shoot, engagement portraits Surat | /services/portrait-photography | Choose timing and setting, enquire about a session |
| High · Shree Capture phone, WhatsApp, booking, event availability | /enquiry | Call or submit. One contact destination |
| Supporting · founders, team and trust | /about | Meet the studio and check contact details |
| Supporting · samples, portfolios, travel photography | /work | Browse categories and open a gallery |
| Supporting · planning, project and image-specific discovery | /stories and individual /story/ pages | Learn from a frame, then visit a service |

Defer standalone family, general event, engagement and film pages until there is distinct demand, confirmed scope and approved work. Keep comparison searches on the relevant service page. Avoid typo pages, unsupported city lists and repetitive neighbourhood pages. If the two Ahmedabad pages attract identical queries without distinct engagement, assess consolidation with a permanent redirect to the full sequence.

## Owner setup for Google Maps and Business Profile

Follow [eligibility](https://support.google.com/business/answer/13763036), [representation rules](https://support.google.com/business/answer/3038177) and [service areas](https://support.google.com/business/answer/9157481). No changes have been made.

1. Confirm the team meets clients in person for shoots. An online-only operation is ineligible. Search Maps by name and phone first. Claim the existing record if found, request ownership if necessary, or create one profile through [Google Business Profile](https://www.google.com/business/). Use an owner-controlled account and grant managers separate access.
2. Prepare the real trading name **Shree Capture**, supporting business documents, equipment and evidence of operation for the verification method Google offers. Select **Photographer** as primary if available and accurate. Consider **Wedding photographer** as primary if weddings dominate, otherwise secondary. Add **Video production service** only if genuinely offered and available. Avoid storefront categories without customer-facing premises.
3. For on-location service, provide the real base privately if requested for verification, hide the street address and select Surat, Gujarat, India as the service city. Add only regularly served nearby areas after confirmation. Do not use a virtual address, borrowed office or past travel destination. Show premises only if eligible, staffed and signed. Confirm real customer contact hours before entering them.
4. Check the public contact sheet below against the website and Instagram. Use the primary number the team actually answers. Keep the current handle unless the owner changes it. Add links where supported and link the Instagram bio back to the canonical homepage.
5. Suggested description for review — “Shree Capture is a photography and cinematography studio founded by three brothers serving Surat, Gujarat. We photograph weddings and portraits and create cinematic wedding films. We plan coverage around your ceremonies, locations and the people you want to remember.” Add verified services individually, with plain-language scope. Omit unconfirmed prices and guarantees.
6. Upload a clear logo and a rights-cleared cover, then a small varied selection of wedding moments, portraits and team-at-work images. Check crops. Post a useful planning tip or approved project every two weeks, linking to its relevant page. Check suggested edits, calls and website interactions monthly.
7. After delivery invite every genuine client equally using the profile’s review link. Suggested message — “Thank you for choosing Shree Capture. Would you share an honest review of your experience here? [review link]” No incentives, filtering, scripted praise or pressure. Thank reviewers personally, avoid private details, and take complaints to a direct channel. Ask separately before reusing quotes or photos. See [Google review guidance](https://support.google.com/business/answer/3474122).

| Field | Existing public record to confirm |
|---|---|
| Website | https://shree-capture.onrender.com/ |
| Darshan Gajera · current primary and WhatsApp | +91 99041 13173 |
| Prince Gajera | +91 83479 97413 |
| Jenil Gajera | +91 63511 95084 |
| Email | shreemukundamcapture@gmail.com |
| Instagram | [@shreemukundamcapture](https://instagram.com/shreemukundamcapture) |

## Search Console and measurement

1. With owner approval, add **URL prefix** in [Search Console](https://search.google.com/search-console/) for https://shree-capture.onrender.com/ including HTTPS. Choose HTML tag. Copy only the content value into VITE_GOOGLE_SITE_VERIFICATION for an approved public rebuild. Confirm it in the homepage source before clicking Verify. Keep the tag on later builds. See [ownership verification](https://support.google.com/webmasters/answer/9008080).
2. Submit https://shree-capture.onrender.com/sitemap.xml under Sitemaps and check the last read, errors and discovered count. Use [URL Inspection](https://support.google.com/webmasters/answer/9012289) for home, both services, work, a story, about, packages and enquiry. Compare fetched HTML, screenshots and Google-selected canonicals. Test live, then request indexing selectively for new or materially updated pages.
3. Weekly, filter Page indexing by submitted URLs. Investigate 404, server failures, accidental noindex, redirects and duplicate canonicals. Compare crawled-but-unindexed stories against search intent and expand only when genuine evidence adds value. Keep deliberate exclusions excluded.
4. Every 28 days export [Performance](https://support.google.com/webmasters/answer/7576553) separately for Web and Image. Compare equal periods for India, mobile and all devices. Filter brand with `(?i)shre+\s*capture`, then exclude it for non-brand review. Compare queries by landing page, clicks, impressions, CTR and average position. Position is an aggregate. Use city terms in queries and Business Profile Performance as local indicators. Watch mobile and desktop Core Web Vitals and sample availability.
5. The optional window event `shree:conversion` has only a fixed string in detail. Values are wedding_visit, portrait_visit, phone_click, whatsapp_click and enquiry_saved. The last requires a positive server acknowledgement. Clicks do not prove calls or messages. There is no tracker, storage or transmission here. After explicit approval and applicable consent, connect only these values to aggregate counters on canonical public routes. Disable automatic page URLs, queries, fragments, referrers, outbound destinations, session replay and form capture. Never send contact data, WhatsApp text, tokens or client records. Before attribution is available, use voluntary source information during follow-up and count qualified leads manually. Do not infer individual conversions from Search Console.

## Ninety days from approved launch

| Days | Editorial and local work | Measurement |
|---|---|---|
| 1–7 | Confirm consent register, verify accounts and inspect key pages | Start the baseline log |
| 8–14 | Review the Surat haldi with its photographer. Add a genuine planning decision and approved sequence if available | Check image discovery |
| 15–21 | Prepare a first-person guide to choosing a photographer in Surat using real questions clients ask | Review non-brand queries |
| 22–28 | Publish the reviewed guide or improve the wedding FAQ. Add one relevant vendor credit with permission | Export first 28 days |
| 29–35 | Expand package guidance with a real, anonymous coverage comparison and no private quote | Check package-to-contact journeys |
| 36–42 | Prepare a pre-wedding checklist covering location access, light and wardrobe | Check portrait landing queries |
| 43–49 | Add the approved checklist to the portrait page. Invite a genuine venue collaborator to review access details | Review Maps calls and clicks |
| 50–56 | Review a real engagement or ceremony sequence. Obtain consent for names, imagery and vendor credits separately | Compare second 28 days |
| 57–63 | Publish a cleared story with a specific problem, decision and result, or revise an existing one | Inspect its canonical and images |
| 64–70 | Document an actual film edit or colour-grading decision with cleared stills and audio rights | Assess demand for a film page |
| 71–77 | Share a useful approved behind-the-scenes example with one relevant local publication | Record genuine referral traffic |
| 78–84 | Review recurring event planning questions. Expand only verified services and request honest feedback after delivery | Review lead quality and duplicate queries |
| 85–90 | Refresh stale captions and links, check permissions again and agree the next three topics | Compare days 63–90 with days 1–28 |

Each story needs the photographer’s firsthand account, client sign-off, exact allowed location detail, cleared images, captions, a useful planning lesson, related service and one enquiry path. Record permissions privately. Without evidence, skip publication. Verify a small number of locally relevant directory listings such as Justdial or a wedding marketplace only if accurate and free. Match the public contact sheet. Ask real planners and venues to credit approved galleries where useful. Offer editorial context to local publications. Never trade links, buy placements or send automated pitches.

### Working targets, subject to the first baseline

| Measure | Day 90 goal |
|---|---|
| Brand discovery | Homepage receives branded impressions in each of the final four weeks where reporting volume permits |
| Index coverage | All 17 submitted pages reachable, at least 15 indexed including both services, zero known private results |
| Web impressions and clicks | +20% impressions and +10% clicks over the first 28 days. If zero, aim first for 100 impressions and 5 clicks |
| Image search | At least three distinct story URLs with image impressions and one image click |
| Local visibility | Verified eligible profile and at least five combined website clicks or call actions in the final 28 days |
| Service visibility | Each service receives impressions from three relevant non-brand query variations where reported |
| Enquiries | At least two distinct qualified organic enquiries in the final 28 days. Deduplicate by client privately and record unknown sources separately |

These are planning thresholds, not predictions. Log seasonality, missing data and launch delays. Google describes the local factors in its [local ranking guidance](https://support.google.com/business/answer/7091).

### Future domain option

Only after a separate decision, verify both properties, enable HTTPS, keep paths, update VITE_SITE_URL, public enquiry origins, API allowlists and social/profile links together. Rebuild and verify canonicals, structured data, cards and XML. Configure permanent one-to-one redirects on the old host, keep them for at least a year, submit the new sitemap, use Change of Address if eligible and monitor both properties. Test authentication and quotation handoffs separately. See [Google’s migration guide](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).

## Implementation record

[See the full inventory of 17 canonical paths, page titles, descriptions and social images](SEO-inventory.md). This is a snapshot of the local build. Review it again after any content, image or origin changes.

| Scope | Files changed for this work |
|---|---|
| Build and search | scripts/prerender.ts, scripts/previewSeo.ts, src/seo/metadata.ts, src/seo/prerender.tsx, src/seo/Seo.tsx, src/seo/events.ts |
| Page structure | src/routes.tsx, src/styles.css, src/components/ServiceLinks.tsx, src/pages/ServicePage.tsx, src/data/services.ts |
| Existing pages | src/pages/Home.tsx, About.tsx, OurWork.tsx, PhotoStory.tsx, Enquiry.tsx and Packages.tsx |
| Images and stories | src/data/photoPlacements.ts, src/data/photoVariants.ts, src/data/portfolio.ts, src/components/Photo.tsx, src/components/gallery/StoryCard.tsx |
| Conversion and checks | src/components/enquiry/EnquiryForm.tsx, tests/seo-regression.mjs, tests/header-hover-regression.mjs |
| Guidance | README.md routing section, SEO.md, SEO-inventory.md |

Unrelated workspace changes to environment templates, ignores, error reporting, session handling and parts of README were preserved. Do not stage the entire working tree indiscriminately.

### Repeatable local verification

Use the public repository with Node 24. Run npm run dev for the standalone Vite frontend. Remote photo overrides, package data and real submissions require their existing configured backend. Use local fixtures for testing. Build the public root with npm run build, run npm run lint and npm run typecheck, then npm run test:seo and npm run test:header-hover. Run npm run preview on loopback for HTTP checks. Use a separate output directory for a Vite build with --base=/portfolio/ and check that it has no sitemap and starts noindex. Never deploy that output as the public site.

### Mobile lab measurements

Lighthouse 13.9.0, local Vite preview, headless Chrome, default simulated mobile throttling, SEO and performance categories. One baseline per original sample before edits, one final run per listed page, sequentially after layout checks. Earlier overlapping Chrome runs had large blocking-time spikes and are excluded. These are individual lab observations with local API configuration, not field data or evidence of causality. A dash indicates an unmeasured baseline.

| Route | Before performance / SEO | Before LCP s / CLS / TBT ms | After performance / SEO | After LCP s / CLS / TBT ms |
|---|---|---|---|---|
| / | 99 / 100 | 1.96 / 0.0000 / 59 | 99 / 100 | 1.98 / 0.0017 / 96 |
| /work | 92 / 100 | 3.31 / 0.0012 / 13 | 81 / 100 | 2.62 / 0.0000 / 635 |
| /enquiry | 95 / 100 | 2.70 / 0.0009 / 39 | 99 / 100 | 2.26 / 0.0009 / 0 |
| /services/wedding-photography | — | — | 99 / 100 | 2.04 / 0.0015 / 73 |
| /services/portrait-photography | — | — | 99 / 100 | 1.98 / 0.0017 / 35 |
| /stories | — | — | 97 / 100 | 2.64 / 0.0022 / 0 |
| /story/outdoor-portraits | — | — | 96 / 100 | 2.72 / 0.0007 / 49 |
| /about | — | — | 99 / 100 | 2.10 / 0.0023 / 43 |
| /packages | — | — | 99 / 100 | 0.91 / 0.0026 / 123 |

The home and service samples were below 2.5 seconds. Portfolio, Stories and the multi-image portrait story missed that threshold. Portfolio's first performance score fell despite faster LCP, with higher total blocking time (TBT). Check the masthead image, competing gallery decodes, fonts and main-thread tasks on a representative mobile device before making further compression decisions. Home transferred about 1.05 MB in both samples. Locally hosted fonts use swap. No third-party tracking scripts were added. The initial JS chunk changed from 95.95 to 98.24 kB gzip, main CSS from 10.05 to 10.38 kB gzip. The lazy service chunk is 2.07 kB gzip. Vite still warns about the existing 502.99 kB minified PDF preview loaded separately from normal browsing. Changes elsewhere in the shared tree may affect the bundle comparison.

All lab CLS samples are comfortably under 0.1. TBT is diagnostic and cannot establish INP. Use the 75th percentile of actual visits by device when sufficient field data exists, targeting LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. See [Web Vitals](https://web.dev/articles/vitals). Local measurements do not include real network latency, hosting redirects, API package results or Cloudinary replacement timing.

### Verification evidence

- Build, TypeScript, lint and XML well-formedness passed. Public SEO regression passed all three tests. All 17 canonical documents returned 200 with main content, one H1, distinct titles and descriptions and matching social tags. Local navigation reached all pages. No broken referenced local assets were found. Every sitemap image returned an image MIME type and 200. The preview returned 308 for the tested index variant preserving the query, 404 for missing services, stories, concepts and unknown routes, and noindex headers for login, shared and edit examples.
- Chrome checked 17 pages at 320, 390 and 1440 CSS pixels with off-site requests blocked. All 51 checks had one H1, no horizontal page overflow and decoded images. Both service visit events fired with the expected fixed values. Reviewed the gallery visually and corrected the artisan mismatch.
- The existing header and enquiry suite passed. Two intermediate reruns timed out on a post-refresh menu tap and an image swipe. The test now waits for the page effect and the second image to finish before acting. Final run passed with Node's test-force-exit flag for runner shutdown, including mocked submission failure, retry and success, a single saved event and prevented WhatsApp and telephone clicks. No enquiry or external message was sent.
- A Vite dev server was already active on localhost port 5175. A second process correctly encountered the project lock. The active server served the new route and its TypeScript module. Existing dev-only founder review behavior remains distinct from production HTML.
- A separate editor build using /portfolio/ produced no sitemap and included noindex, nofollow. This is a build check only.
- Two extra Portfolio samples scored 97 and 94 for performance with LCP of 2.39 and 3.02 seconds and TBT of 33 and 0 ms. Across three runs the median was 94 for performance and 2.62 seconds for LCP. The shared workspace was rebuilt during the follow-up window, so treat the repeat figures as a variability check. Retest from a fixed release artifact on an authorized host.
