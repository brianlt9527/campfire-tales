import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/**
 * Automatically injects all built assets (JS, CSS, WebP artwork, icons)
 * into dist/sw.js so the entire illustrated PWA works 100% offline on first load.
 */
function offlinePrecachePlugin() {
  return {
    name: 'campfire-offline-precache',
    closeBundle() {
      const distDir = path.resolve('dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const listWebFiles = (subdir) => {
        const full = path.join(distDir, subdir);
        if (!fs.existsSync(full)) return [];
        return fs
          .readdirSync(full)
          .filter((f) => !f.endsWith('.map'))
          .sort()
          .map((f) => `/${subdir}/${f}`);
      };

      const precacheList = [
        '/',
        '/index.html',
        '/manifest.webmanifest',
        '/favicon.svg',
        ...listWebFiles('icons'),
        ...listWebFiles('art'),
        ...listWebFiles('assets'),
      ];

      let swCode = fs.readFileSync(swPath, 'utf8');
      const buildStamp = Date.now().toString(36);
      swCode = swCode.replace(
        /const CACHE_NAME = '[^']+';/,
        `const CACHE_NAME = 'campfire-tales-${buildStamp}';`
      );
      swCode = swCode.replace(
        /const PRECACHE_ASSETS = \[[\s\S]*?\];/,
        `const PRECACHE_ASSETS = [\n${precacheList.map((u) => `  '${u}',`).join('\n')}\n];`
      );
      fs.writeFileSync(swPath, swCode, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), offlinePrecachePlugin()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              test: /node_modules/,
            },
            {
              name: 'deck-data',
              test: /src\/data\/(cards|challenges)/,
            },
          ],
        },
      },
    },
  },
});

