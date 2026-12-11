import { cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { BASE_PATH } from './src/config.ts';
import { insertAppHtml } from './scripts/static-html.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));

function preservedAssets(): Plugin {
  let serverBuild = false;
  return {
    name: 'preserved-public-assets',
    apply: 'build',
    configResolved(config) { serverBuild = Boolean(config.build.ssr); },
    async closeBundle() {
      if (!serverBuild) await cp(resolve(root, 'assets'), resolve(root, 'dist/assets'), { recursive: true });
    },
  };
}

function developmentHtml(): Plugin {
  return {
    name: 'development-static-profile',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      async handler(html, context) {
        if (!context.server) return html;
        const { render } = await context.server.ssrLoadModule('/src/entry-server.tsx');
        return insertAppHtml(html, render());
      },
    },
  };
}

export default defineConfig({
  base: BASE_PATH,
  publicDir: false,
  plugins: [react(), preservedAssets(), developmentHtml()],
  build: { outDir: 'dist', assetsDir: 'bundles', target: 'es2022' },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
