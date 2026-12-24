import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Plugin, type ResolvedConfig } from 'vite';

export function prerender(): Plugin {
  let config: ResolvedConfig;
  const pageChunks = new Map<string, string[]>();
  const styles = new Map<string, string[]>();
  return {
    name: 'shree-public-prerender',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    generateBundle(_options, bundle) {
      const chunksFor = (file: string, files: Set<string>) => {
        const chunk = bundle[file];
        if (
          !chunk ||
          chunk.type !== 'chunk' ||
          chunk.isEntry ||
          files.has(file)
        )
          return;
        files.add(file);
        for (const dependency of chunk.imports) chunksFor(dependency, files);
      };

      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        const entry = chunk.facadeModuleId?.match(
          /\/src\/pages\/([^/]+)\.tsx$/,
        )?.[1];
        if (!entry) continue;
        const files = new Set<string>();
        chunksFor(chunk.fileName, files);
        pageChunks.set(entry, [...files]);
        styles.set(entry, [...(chunk.viteMetadata?.importedCss ?? [])]);
      }
    },
    async closeBundle() {
      // The backend also builds this project under /portfolio/ for the editor.
      if (config.base !== '/' || config.build.ssr) return;
      const out = resolve(config.root, config.build.outDir);
      const template = await readFile(resolve(out, 'index.html'), 'utf8');
      const headMarker = /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/;
      const rootMarker = '<div id="root"></div>';
      if (!headMarker.test(template) || !template.includes(rootMarker)) {
        throw new Error('Public HTML is missing the prerender placeholders.');
      }
      const scratch = await mkdtemp(
        resolve(config.root, 'node_modules', '.shree-seo-'),
      );
      try {
        await build({
          configFile: false,
          root: config.root,
          mode: config.mode,
          envDir: config.envDir,
          base: config.base,
          publicDir: false,
          logLevel: 'warn',
          build: {
            ssr: 'src/seo/prerender.tsx',
            outDir: scratch,
            rollupOptions: { output: { entryFileNames: 'render.mjs' } },
          },
        });
        const {
          render,
          privateLogin,
          publicRoutes,
          sharedPackages,
          sitemapUrls,
          sitemapImages,
        } = (await import(
          pathToFileURL(resolve(scratch, 'render.mjs')).href
        )) as {
          render(
            path: string,
          ): Promise<{ head: string; body: string; entry?: string }>;
          privateLogin: string;
          sharedPackages: string;
          publicRoutes: string[];
          sitemapImages(url: string): string[];
          sitemapUrls(): string[];
        };
        for (const path of [
          ...publicRoutes,
          privateLogin,
          sharedPackages,
          '/404.html',
        ]) {
          const page = await render(path);
          const target = resolve(
            out,
            path === '/404.html' ? '404.html' : '.' + path + '/index.html',
          );
          await mkdir(dirname(target), { recursive: true });
          const preloads = (pageChunks.get(page.entry ?? '') ?? []).map(
            (file) => `<link rel="modulepreload" href="/${file}">`,
          );
          const css = (styles.get(page.entry ?? '') ?? []).map(
            (file) => `<link rel="stylesheet" href="/${file}">`,
          );
          // React emits resource hints at the start of renderToString output.
          // Reuse the actual srcset and sizes before script discovery, without
          // adding another download or guessing the LCP asset from the OG card.
          const lead: string[] = [];
          const body = page.body.replace(
            /<link rel="preload" as="image"[^>]*>/g,
            (hint) => {
              if (hint.includes('fetchPriority="high"')) {
                lead.push(hint);
                return '';
              }
              const wordmark = 'href="/brand/header-wordmark.webp"';
              return hint.includes(wordmark) && template.includes(wordmark)
                ? ''
                : hint;
            },
          );
          const head = [...lead, page.head].join('\n    ');
          const html = template
            .replace(
              '</head>',
              () => [...css, ...preloads].join('\n    ') + '\n  </head>',
            )
            .replace(headMarker, () => head)
            .replace(
              rootMarker,
              () => `<div id="root" data-prerendered="${path}">${body}</div>`,
            );
          await writeFile(target, html);
        }
        const xml = (url: string) =>
          url
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;');
        const urls = sitemapUrls().map((url) => {
          const images = sitemapImages(url).map(
            (src) =>
              `<image:image><image:loc>${xml(src)}</image:loc></image:image>`,
          );
          return `  <url><loc>${xml(url)}</loc>${images.join('')}</url>`;
        });
        await writeFile(
          resolve(out, 'sitemap.xml'),
          [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
            ...urls,
            '</urlset>',
            '',
          ].join('\n'),
        );
        await writeFile(
          resolve(out, 'robots.txt'),
          [
            'User-agent: *',
            'Allow: /',
            '',
            `Sitemap: ${new URL('/sitemap.xml', sitemapUrls()[0])}`,
            '',
          ].join('\n'),
        );
      } finally {
        await rm(scratch, { recursive: true, force: true });
      }
    },
  };
}
