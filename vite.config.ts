import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { prerender } from './scripts/prerender.ts';
import { previewSeo } from './scripts/previewSeo.ts';

const proxy = { '/api': 'http://127.0.0.1:3001' };

export default defineConfig({
  plugins: [
    react(),
    prerender(),
    previewSeo(),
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
