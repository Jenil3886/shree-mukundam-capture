import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

export function previewSeo(): Plugin {
  return {
    name: 'shree-public-preview-routing',
    configurePreviewServer({ config, middlewares }) {
      if (config.base !== '/') return;
      const out = resolve(config.root, config.build.outDir);
      middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (
          !['GET', 'HEAD'].includes(req.method ?? '') ||
          /^\/api(?:\/|$)/.test(url.pathname)
        )
          return next();
        const path =
          url.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') ||
          '/';
        const isDocument = /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/i.test(path);
        if (path !== '/404.html' && !isDocument && /\.[^/]+$/.test(path)) {
          return next();
        }

        try {
          const page = isDocument
            ? await readFile(
                resolve(out, '.' + path + '/index.html'),
                'utf8',
              ).catch((error: NodeJS.ErrnoException) => {
                if (!['ENOENT', 'ENOTDIR'].includes(error.code ?? ''))
                  throw error;
              })
            : undefined;
          if (page && url.pathname !== path) {
            res.writeHead(308, { Location: path + url.search }).end();
            return;
          }
          const body =
            page ?? (await readFile(resolve(out, '404.html'), 'utf8'));
          res.statusCode = page ? 200 : 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          if (
            !page ||
            path === '/studio/login' ||
            path === '/packages/shared' ||
            url.searchParams.get('edit') === '1'
          ) {
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          }
          res.end(req.method === 'HEAD' ? undefined : body);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}
