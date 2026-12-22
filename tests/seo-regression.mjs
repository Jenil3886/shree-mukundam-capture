/* global fetch, URL */
import assert from 'node:assert/strict';
import test from 'node:test';
import { access, readFile, readdir } from 'node:fs/promises';
import { preview } from 'vite';
import { stories } from '../src/data/portfolio.ts';

const publicPaths = [
  '/',
  '/work',
  '/stories',
  '/about',
  '/packages',
  '/enquiry',
  ...stories.map(({ slug }) => '/story/' + slug),
];
const htmlHead = (html) => html.split('</head>', 1)[0];
const attribute = (tag, name) =>
  tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const seoTags = (head, type) =>
  [
    ...head.matchAll(new RegExp(`<${type}\\b[^>]*data-site-seo[^>]*>`, 'g')),
  ].map(([tag]) => tag);

const dist = new URL('../dist/', import.meta.url);
const local = 'https://test.example';
const artifact = (path) => readFile(new URL(path.slice(1), dist), 'utf8');

test('built HTML contains crawlable content and route-specific metadata', async () => {
  const robots = await artifact('/robots.txt');
  const sitemapUrl = /^Sitemap: (https:\/\/[^\s]+\/sitemap\.xml)$/m.exec(
    robots,
  )?.[1];
  assert.ok(sitemapUrl, robots);
  const canonicalOrigin = new URL(sitemapUrl).origin;
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  const sitemap = await artifact('/sitemap.xml');
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]),
    publicPaths.map((path) => canonicalOrigin + path),
  );
  const shared = await artifact('/packages/shared/index.html');
  assert.match(htmlHead(shared), /name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(sitemap, /packages\/shared/);
  const titles = new Set();
  const descriptions = new Set();
  const links = new Set();
  const images = new Set();
  for (const path of publicPaths) {
    const html = await artifact(
      path === '/' ? '/index.html' : path + '/index.html',
    );
    const head = htmlHead(html);
    const preloads = [
      ...head.matchAll(/<link rel="modulepreload" href="([^"]+)">/g),
    ].map((match) => match[1]);
    assert.ok(preloads.length > 0, path);
    assert.ok(
      preloads.every((file) => !/PhotoEditor|ConceptPreview/.test(file)),
      path,
    );
    for (const file of preloads) await access(new URL(file.slice(1), dist));

    const title = head.match(/<title data-site-seo>([^<]+)<\/title>/)?.[1];
    assert.ok(title, path);
    titles.add(title);
    const metas = new Map(
      seoTags(head, 'meta').map((tag) => [
        attribute(tag, 'name') ?? attribute(tag, 'property'),
        attribute(tag, 'content'),
      ]),
    );
    assert.ok(metas.get('description'), path);
    descriptions.add(metas.get('description'));
    assert.equal(
      seoTags(head, 'link')
        .find((tag) => attribute(tag, 'rel') === 'canonical')
        ?.match(/href="([^"]+)"/)?.[1],
      canonicalOrigin + path,
    );
    assert.equal(metas.get('og:url'), canonicalOrigin + path);
    assert.equal(metas.get('twitter:card'), 'summary_large_image');
    for (const key of [
      'og:title',
      'og:description',
      'og:image:alt',
      'twitter:title',
      'twitter:description',
      'twitter:image:alt',
    ])
      assert.ok(metas.get(key), path + ' ' + key);
    for (const key of ['og:image', 'twitter:image']) {
      const image = new URL(metas.get(key));
      assert.equal(image.origin, canonicalOrigin);
      images.add(image.pathname);
    }
    const structured = JSON.parse(
      head.match(
        /<script data-site-seo type="application\/ld\+json">(.*?)<\/script>/,
      )?.[1],
    );
    assert.equal(structured['@context'], 'https://schema.org');
    const types = structured['@graph'].flatMap((node) => node['@type']);
    for (const type of ['Organization', 'WebSite', 'ImageObject'])
      assert.ok(types.includes(type), path + ' ' + type);
    assert.equal(types.includes('Article'), path.startsWith('/story/'), path);
    assert.equal(types.includes('BreadcrumbList'), path !== '/', path);
    assert.doesNotMatch(
      JSON.stringify(structured),
      /"(?:aggregateRating|review|streetAddress)":/,
    );
    assert.match(html, /<main id="main-content"/, path);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, path);
    for (const [tag] of html.matchAll(/<img[^>]+>/g)) {
      assert.notEqual(attribute(tag, 'alt'), undefined, path);
      const src = attribute(tag, 'src');
      if (src?.startsWith('/')) images.add(src);
      const srcset = attribute(tag, 'srcSet') ?? attribute(tag, 'srcset');
      for (const variant of srcset?.split(', ') ?? []) {
        const [candidate] = variant.split(' ');
        if (candidate.startsWith('/')) images.add(candidate);
      }
    }
    for (const [tag] of html.matchAll(/<a\b[^>]+>/g)) {
      const href = attribute(tag, 'href');
      if (href?.startsWith('/') && !href.startsWith('//'))
        links.add(new URL(href, local).pathname);
    }
  }
  assert.equal(titles.size, publicPaths.length);
  assert.equal(descriptions.size, publicPaths.length);
  for (const path of links)
    assert.ok([...publicPaths, '/studio/login'].includes(path), path);
  for (const path of images) await access(new URL(path.slice(1), dist));
});

test('public preview serves success, redirect and error status codes', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  t.after(() => server.close());
  const local = 'http://127.0.0.1:' + server.httpServer.address().port;
  for (const path of publicPaths) {
    const response = await fetch(local + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /<main id="main-content"/, path);
  }
  const sitemap = await fetch(local + '/sitemap.xml');
  assert.match(sitemap.headers.get('content-type'), /xml/);
  for (const [path, status] of [
    ['/studio/login', 200],
    ['/story/not-published', 404],
    ['/not-a-route', 404],
    ['/not_a_route', 404],
    ['/404.html', 404],
  ]) {
    const response = await fetch(local + path, { redirect: 'manual' });
    assert.equal(response.status, status, path);
    assert.match(response.headers.get('x-robots-tag'), /noindex/);
    const head = htmlHead(await response.text());
    assert.match(head, /name="robots" content="noindex, nofollow"/, path);
    assert.doesNotMatch(head, /rel="canonical"/, path);
  }
  const redirect = await fetch(local + '/work/index.html?category=wedding', {
    redirect: 'manual',
  });
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), '/work?category=wedding');
});

test('the built site keeps the public About content while the redesign awaits approval', async () => {
  const home = await artifact('/index.html');
  const about = await artifact('/about/index.html');
  const builtAssets = await readdir(new URL('assets/', dist));
  assert.ok(
    builtAssets.every(
      (name) => !/^(courtyard|prince|darshan|jenil)-\d+-/.test(name),
    ),
  );
  assert.match(home, /A little about the studio/);
  assert.match(about, /Made with a sense of <em>wonder\.<\/em>/);
  for (const html of [home, about]) {
    assert.doesNotMatch(
      html,
      /Photo awaiting owner approval|Profile awaiting approval|aboutReview=1|Cinematographer &amp; Video Editor|EST\. 2026|Conceptual illustration|Different perspectives/,
    );
    assert.doesNotMatch(html, /"@type"\s*:\s*"Person"/);
  }
});
