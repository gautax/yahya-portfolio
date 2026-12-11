import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { insertAppHtml } from './static-html.mjs';

execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '--noEmit'], { stdio: 'inherit' });
await build();
await build({ build: { ssr: 'src/entry-server.tsx', outDir: '.prerender', emptyOutDir: true, minify: false } });
const { render } = await import(pathToFileURL(resolve('.prerender/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
await writeFile('dist/index.html', insertAppHtml(template, render()));
await writeFile('dist/.nojekyll', '');
execFileSync(process.execPath, [resolve('scripts/verify-dist.mjs')], { stdio: 'inherit' });
console.log('Built static React portfolio. No server is required in production.');
