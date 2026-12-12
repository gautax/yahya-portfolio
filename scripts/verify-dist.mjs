import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, access } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { parse } from 'parse5';

const root = resolve('dist');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
const fixture = JSON.parse(await readFile('tests/fixtures/portfolio-baseline.json', 'utf8'));
const presentation = JSON.parse(await readFile('tests/fixtures/release-presentation.json', 'utf8'));
const canonical = 'https://gautax.github.io/yahya-portfolio/';
const base = '/yahya-portfolio/';
const elements = [];
function walk(node) {
  if (node.tagName) elements.push(node);
  for (const child of node.childNodes ?? []) walk(child);
}
walk(parse(html));
const attr = (node, name) => node.attrs?.find((item) => item.name === name)?.value;
const text = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join(' ');
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const ids = elements.map((node) => attr(node, 'id')).filter(Boolean);
assert.equal(new Set(ids).size, ids.length, 'Duplicate generated IDs');
assert.equal(elements.filter((node) => node.tagName === 'h1').length, 1);
assert.equal(attr(elements.find((node) => attr(node, 'rel') === 'canonical'), 'href'), canonical);
assert.ok(!html.includes('<!--app-html-->'), 'HTML was not pre-rendered');
assert.ok(!html.includes('/src/main.tsx'), 'Unbuilt entry reached dist');

const links = elements.filter((node) => node.tagName === 'a').map((node) => new URL(attr(node, 'href') ?? '', canonical).href);
for (const project of Object.values(fixture.projects)) {
  for (const [, url] of project.links) assert.ok(links.includes(url), `Missing project link: ${url}`);
}
for (const url of ['https://github.com/gautax', 'https://www.linkedin.com/in/yahya-menkari', 'https://medium.com/@yahya.menkari', 'https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share', 'mailto:yahya.menkari.ai@gmail.com']) assert.ok(links.includes(url), `Missing profile: ${url}`);
for (const name of ['YahyaMenkari-CV-2026-ATS.pdf', 'YahyaMenkari-CV-2026.pdf']) assert.ok(links.includes(canonical + 'assets/' + name));
for (const [id, expected] of Object.entries(fixture.sections)) {
  const section = elements.find((node) => attr(node, 'id') === id);
  assert.ok(section, `Missing professional section ${id}`);
  const heading = presentation.sectionHeadings[id];
  const approvedText = heading ? expected.replace(heading.before, heading.after) : expected;
  assert.equal(normalize(text(section)), approvedText, `Professional content changed: ${id}`);
}
for (const element of elements) {
  if (element.tagName === 'link' && !['stylesheet', 'icon', 'preload', 'modulepreload'].includes(attr(element, 'rel'))) continue;
  const value = element.tagName === 'script' || element.tagName === 'img' ? attr(element, 'src') : element.tagName === 'link' ? attr(element, 'href') : undefined;
  if (!value || value.startsWith('#') || value.startsWith('data:')) continue;
  const url = new URL(value, canonical);
  if (url.origin !== new URL(canonical).origin) continue;
  assert.ok(url.pathname.startsWith(base), `Resource escaped Pages base: ${url}`);
  const file = resolve(root, decodeURIComponent(url.pathname.slice(base.length)));
  assert.ok(file.startsWith(root + sep), `Unsafe output path ${file}`);
  await access(file);
}
for (const [file, expected] of Object.entries(fixture.assets)) {
  const bytes = await readFile(resolve(root, file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, `Original asset changed: ${file}`);
}
await access(resolve(root, '.nojekyll'));
for (const image of presentation.diagrams) {
  const bytes = await readFile(resolve(root, image.file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256, `Diagram changed: ${image.file}`);
}
console.log(`Verified pre-rendered HTML, Pages paths, professional content, links and ${Object.keys(fixture.assets).length} unchanged assets.`);
