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
  '/services/wedding-photography',
  '/services/portrait-photography',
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
  const graph = new Map();
  for (const path of publicPaths) {
    const outbound = new Set();
    graph.set(path, outbound);
    const html = await artifact(
      path === '/' ? '/index.html' : path + '/index.html',
    );
    const head = htmlHead(html);
    const preloads = [
      ...head.matchAll(/<link rel="modulepreload" href="([^"]+)">/g),
    ].map((match) => match[1]);
    assert.ok(preloads.length > 0, path);
    if (path === '/work' || path === '/stories' || path.startsWith('/story/')) {
      const hints = [...head.matchAll(/<link[^>]*as="image"[^>]*>/gi)]
        .map(([tag]) => tag)
        .filter((tag) => /fetchpriority="high"/i.test(tag));
      assert.equal(hints.length, 1, path);
      const lead = html.match(/<img[^>]*fetchpriority="high"[^>]*>/i)?.[0];
      assert.ok(lead, path);
      assert.equal(attribute(lead, 'loading'), 'eager');
      assert.ok(attribute(lead, 'srcSet'));
      assert.equal(
        attribute(hints[0], 'imageSrcSet'),
        attribute(lead, 'srcSet'),
      );
      assert.equal(attribute(hints[0], 'imageSizes'), attribute(lead, 'sizes'));
      assert.ok(head.indexOf(hints[0]) < head.indexOf('<script type="module"'));
      assert.equal(
        html.split(
          'rel="preload" as="image" href="/brand/header-wordmark.webp"',
        ).length,
        2,
      );
    }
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
    assert.equal(metas.get('og:site_name'), 'Shree Capture');
    assert.equal(metas.get('og:title'), title);
    assert.equal(metas.get('twitter:title'), title);
    assert.equal(metas.get('og:description'), metas.get('description'));
    assert.equal(metas.get('twitter:description'), metas.get('description'));
    assert.equal(metas.get('twitter:image'), metas.get('og:image'));
    assert.equal(metas.get('robots'), 'index, follow, max-image-preview:large');
    assert.equal(
      seoTags(head, 'link').filter(
        (tag) => attribute(tag, 'rel') === 'canonical',
      ).length,
      1,
    );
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
    const business = structured['@graph'].find(
      (node) => node['@type'] === 'Organization',
    );
    const imageNode = structured['@graph'].find(
      (node) => node['@type'] === 'ImageObject',
    );
    assert.equal(imageNode.contentUrl, metas.get('og:image'));
    assert.equal(imageNode.width.value, Number(metas.get('og:image:width')));
    assert.equal(imageNode.height.value, Number(metas.get('og:image:height')));
    assert.equal(business.areaServed.name, 'Surat');
    assert.equal(business.name, 'Shree Capture');
    assert.equal(business.url, canonicalOrigin + '/');
    assert.equal(new URL(business.logo).origin, canonicalOrigin);
    images.add(new URL(business.logo).pathname);
    if (path.startsWith('/services/')) {
      assert.ok(
        structured['@graph'].some(
          (node) =>
            node['@type'] === 'Service' && node.url === canonicalOrigin + path,
        ),
      );
      assert.match(html, /href="\/enquiry\?category=(Wedding|Portrait)"/);
    }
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
      if (href?.startsWith('/') && !href.startsWith('//')) {
        const target = new URL(href, local).pathname;
        links.add(target);
        outbound.add(target);
      }
    }
  }
  const reached = new Set(['/']);
  for (const path of reached) {
    for (const target of graph.get(path) ?? []) reached.add(target);
  }
  for (const path of publicPaths) assert.ok(reached.has(path), path);
  for (const story of stories) {
    const url = canonicalOrigin + '/story/' + story.slug;
    const block = sitemap.split('<loc>' + url + '</loc>')[1].split('</url>')[0];
    assert.deepEqual(
      [...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(
        (match) => match[1],
      ),
      [...new Set(story.gallery.map((photo) => canonicalOrigin + photo.src))],
    );
    const html = await artifact('/story/' + story.slug + '/index.html');
    for (const photo of story.gallery)
      assert.ok(html.includes('src="' + photo.src + '"'));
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
    const directory = path === '/' ? '' : path;
    for (const alias of [directory + '/', directory + '/index.html']) {
      if (alias === path) continue;
      const redirect = await fetch(local + alias, {
        method: 'HEAD',
        redirect: 'manual',
      });
      assert.equal(redirect.status, 308, alias);
      assert.equal(redirect.headers.get('location'), path, alias);
    }
  }
  const sitemap = await fetch(local + '/sitemap.xml');
  assert.match(sitemap.headers.get('content-type'), /xml/);
  const listedImages = new Set(
    [...(await sitemap.text()).matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(
      (match) => new URL(match[1]).pathname,
    ),
  );
  for (const path of listedImages) {
    const response = await fetch(local + path, {
      method: 'HEAD',
      redirect: 'manual',
    });
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), /^image\//);
  }
  const edit = await fetch(local + '/?edit=1');
  assert.match(edit.headers.get('x-robots-tag'), /noindex/);
  for (const [path, status] of [
    ['/studio/login', 200],
    ['/packages/shared', 200],
    ['/story/not-published', 404],
    ['/services/not-a-service', 404],
    ['/__concepts/a', 404],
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

test('the public enquiry page keeps its form when an editor handoff target is configured', async () => {
  const html = await artifact('/enquiry/index.html');
  assert.match(html, /<form\b/);
  assert.match(html, /Your name/);
  assert.match(html, /Phone number/);
  assert.doesNotMatch(html, /Continue to the public enquiry form/);
});
