import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: 0, strictPort: false } });
try {
  await server.listen();
  const address = server.httpServer.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}/yahya-portfolio/`;
  const response = await fetch(base);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.ok(html.includes('id="root"'));
  assert.ok(html.includes('Yahya'));
  assert.ok(html.includes('AI Job Discovery'));
  assert.ok(html.includes('YahyaMenkari-CV-2026-ATS.pdf'));
  assert.ok(!html.includes('<!--app-html-->'), 'Development HTML is not pre-rendered');
  const entry = await fetch(base + 'src/main.tsx');
  assert.equal(entry.status, 200);
  assert.ok((await entry.text()).includes('hydrateRoot'));
  const pdf = await fetch(base + 'assets/YahyaMenkari-CV-2026.pdf');
  assert.equal(pdf.status, 200);
  assert.ok(pdf.headers.get('content-type')?.includes('application/pdf'));
  console.log('Development server serves pre-rendered content, transformed React and existing assets under the Pages base.');
} finally {
  await server.close();
}
