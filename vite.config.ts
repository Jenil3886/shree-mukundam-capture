import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { prerender } from './scripts/prerender.ts';
import { previewSeo } from './scripts/previewSeo.ts';
import { aboutHeroSizes, aboutHeroWidths } from './src/data/aboutHeroLayout.ts';

const proxy = { '/api': process.env.SHREE_DEV_API_TARGET || 'http://127.0.0.1:3001' };

export default defineConfig({
  cacheDir: process.env.SHREE_DEV_VITE_CACHE,
  plugins: [
    react(),
    prerender(),
    previewSeo(),
    {
      name: 'local-about-hero-preload',
      apply: 'serve',
      transformIndexHtml(_html, context) {
        if (
          context.originalUrl?.split(/[?#]/, 1)[0].replace(/\/$/, '') !==
          '/about'
        )
          return;
        const base = '/src/data/about-review-local/heritage/';
        if (!existsSync(new URL(`.${base}variants.json`, import.meta.url)))
          return;
        const imagesrcset = aboutHeroWidths
          .flatMap((width) => {
            const path = `${base}courtyard-${width}.webp`;
            return existsSync(new URL(`.${path}`, import.meta.url))
              ? [`${path} ${width}w`]
              : [];
          })
          .join(', ');
        if (!imagesrcset) return;
        return [
          {
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              imagesrcset,
              imagesizes: aboutHeroSizes,
              fetchpriority: 'high',
            },
            injectTo: 'head',
          },
        ];
      },
    },
    {
      name: 'public-release-info',
      apply: 'build',
      generateBundle() {
        const commit = process.env.RENDER_GIT_COMMIT;
        if (
          process.env.RENDER_EXTERNAL_HOSTNAME !== 'shree-capture.onrender.com'
        )
          return;
        if (!commit || !/^[0-9a-f]{40}$/.test(commit)) {
          this.error('Render must supply the public site commit SHA.');
        }
        this.emitFile({
          type: 'asset',
          fileName: 'build-info.json',
          source: JSON.stringify({ portfolioCommit: commit }),
        });
      },
    },
  ],
  server: { port: 5175, strictPort: true, proxy },
  preview: { port: 5175, strictPort: true, proxy },
});
