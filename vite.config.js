import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/**
 * Automatically appends Vite-emitted hashed JS/CSS assets into dist/sw.js
 * so the PWA works 100% offline immediately after the very first visit.
 */
function offlinePrecachePlugin() {
  return {
    name: 'campfire-offline-precache',
    closeBundle() {
      const distDir = path.resolve('dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath) || !fs.existsSync(assetsDir)) return;

      const emittedAssets = fs
        .readdirSync(assetsDir)
        .filter((file) => !file.endsWith('.map'))
        .map((file) => `/assets/${file}`);

      let swCode = fs.readFileSync(swPath, 'utf8');
      const buildStamp = Date.now().toString(36);
      swCode = swCode.replace(
        "const CACHE_NAME = 'campfire-tales-v1';",
        `const CACHE_NAME = 'campfire-tales-${buildStamp}';`
      );
      swCode = swCode.replace(
        "'/art/mascot_bunny.webp',",
        `'/art/mascot_bunny.webp',\n  ${emittedAssets.map((a) => `'${a}'`).join(',\n  ')},`
      );
      fs.writeFileSync(swPath, swCode, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), offlinePrecachePlugin()],
});
