#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.PORTFOLIO_QA_URL || 'http://127.0.0.1:4173/yahya-portfolio/';
const CHROME = process.env.PORTFOLIO_QA_CHROME || (process.platform === 'win32'
  ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');
const WIDTHS = [360, 390, 768, 1024, 1440, 1920];
const SECTIONS = ['home', 'projects', 'expertise', 'about', 'contact'];
const IDS = ['outreach', 'weather', 'symptom', 'agents', 'prescription', 'rag'];
const REPOS = {
  outreach: 'https://github.com/gautax/ai-job-outreach-platform',
  weather: 'https://github.com/gautax/Weather-Forcasting-Using-ML',
  symptom: 'https://github.com/gautax/AI-Powered-Symptom-Checker',
  agents: 'https://github.com/gautax/medical-ai-app-with-agents',
  prescription: 'https://github.com/gautax/cloud-deployment-app',
  rag: 'https://github.com/gautax/Agentic_RAG',
};
const ARTICLE = 'https://medium.com/@yahya.menkari/from-raw-weather-station-data-to-24-hour-forecasts-building-an-end-to-end-ai-forecasting-system-c73472605fa1';
const YOUTUBE = 'https://youtu.be/knn3NYxtOrQ';
const VIMEO = 'https://vimeo.com/1091245465?share=copy#t=0';
const UPWORK = 'https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share';
const PROFILES = ['https://github.com/gautax', 'https://www.linkedin.com/in/yahya-menkari', 'https://medium.com/@yahya.menkari'];
const PUBLIC_URL = 'https://gautax.github.io/yahya-portfolio/';
const PDFS = ['assets/YahyaMenkari-CV-2026-ATS.pdf', 'assets/YahyaMenkari-CV-2026.pdf'];
const BLOCKED_REASONS = new Set(['net::ERR_BLOCKED_BY_CLIENT', 'net::ERR_BLOCKED_BY_CLIENT.Inspector']);
const BLOCKED_MESSAGES = new Set([...BLOCKED_REASONS].map((reason) => 'Failed to load resource: ' + reason));
const labelArg = process.argv.find((arg) => arg.startsWith('--label='));
const label = (labelArg ? labelArg.slice(8) : 'run').replace(/[^a-z0-9_-]/gi, '-');
const runID = new Date().toISOString().replace(/[:.]/g, '-') + '-' + label;
const OUT = path.join(ROOT, 'qa', 'artifacts', runID);
const results = { runID, testRevision: 8, nodeVersion: process.version, baseURL: BASE, started: new Date().toISOString(), checks: [], screenshots: [], diagnostics: [], observations: [], notes: [] };
let browser;
let projects;
let signalStudies;
let projectDecisions;
let caseNotes;
let sampleForecast;
let production;
const noScriptPages = new WeakSet();

const relative = (file) => path.relative(ROOT, file).split(path.sep).join('/');
const clean = (value) => value.replace(/\s+/g, ' ').trim();
const resolvedURL = (value, base = BASE) => new URL(value, base).href;

async function sourceManifest() {
  async function filesIn(folder, optional = false) {
    const entries = await fs.readdir(path.join(ROOT, folder), { withFileTypes: true }).catch((error) => {
      if (optional && error.code === 'ENOENT') return [];
      throw error;
    });
    const groups = await Promise.all(entries.map((entry) => entry.isDirectory() ? filesIn(folder + '/' + entry.name) : [folder + '/' + entry.name]));
    return groups.flat();
  }
  const rootFiles = await fs.readdir(ROOT, { withFileTypes: true });
  const configs = rootFiles.filter((entry) => entry.isFile() &&
    /^(?:index\.html|styles\.css|package(?:-lock)?\.json|tsconfig(?:\.[\w-]+)?\.json|vite\.config\.[\w.]+)$/.test(entry.name)).map((entry) => entry.name);
  const files = [...configs, ...await filesIn('src'), ...await filesIn('scripts', true),
    ...await filesIn('assets'), ...await filesIn('public', true)].sort();
  const entries = await Promise.all(files.map(async (file) => {
    const data = await fs.readFile(path.join(ROOT, file));
    return [file, { bytes: data.length, sha256: crypto.createHash('sha256').update(data).digest('hex') }];
  }));
  return Object.fromEntries(entries);
}

async function sourceData(file) {
  return import(pathToFileURL(path.join(ROOT, file)).href);
}

async function settle(page) {
  let ready;
  // Poll from Node: requestAnimationFrame callbacks do not run when page JavaScript is disabled.
  for (let i = 0; i < 200; i++) {
    ready = await page.evaluate(() => ({ fonts: document.fonts.status,
      finite: document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().iterations)).length,
      pendingVisibleImages: [...document.images].filter((img) => {
        const r = img.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight && r.width > 0 && !img.complete;
      }).length }));
    if (ready.fonts === 'loaded' && !ready.finite && !ready.pendingVisibleImages) break;
    await page.waitForTimeout(50);
  }
  assert(ready.fonts === 'loaded' && !ready.finite && !ready.pendingVisibleImages, 'Fonts/images/finite animations did not settle: ' + JSON.stringify(ready));
  let previous;
  let stable = 0;
  for (let i = 0; i < 30 && stable < 3; i++) {
    const geometry = await page.evaluate(() => JSON.stringify([scrollX, scrollY, document.documentElement.scrollWidth,
      document.documentElement.scrollHeight, ...[...document.querySelectorAll('main > section')].map((el) => {
        const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10));
      })]));
    stable = previous === geometry ? stable + 1 : 0;
    previous = geometry;
    await page.waitForTimeout(60);
  }
  assert(stable >= 3, 'Page geometry did not settle before capture/action');
}

async function capture(page, name, selector, viewportOnly = false) {
  await page.mouse.move(1, 1);
  if (selector) {
    if (noScriptPages.has(page)) await page.locator(selector).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    else await page.locator(selector).scrollIntoViewIfNeeded();
  }
  await settle(page);
  const file = path.join(OUT, name + '.png');
  const options = { path: file, animations: 'disabled', caret: 'hide', timeout: 20000,
    ...(selector ? { style: '.site-header { visibility: hidden !important; }' } : {}) };
  if (selector && noScriptPages.has(page)) {
    const clip = await page.locator(selector).evaluate((el) => {
      const r = el.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
    });
    await page.screenshot({ ...options, fullPage: true, clip });
  } else if (selector) await page.locator(selector).screenshot(options);
  else await page.screenshot({ ...options, fullPage: !viewportOnly });
  results.screenshots.push({ name, path: relative(file), selector: selector || (viewportOnly ? 'viewport' : 'full page'),
    headerExcludedDuringCapture: Boolean(selector), width: page.viewportSize().width });
  return relative(file);
}

async function check(name, page, action) {
  const start = Date.now();
  try {
    const detail = await action();
    results.checks.push({ name, status: 'PASS', ms: Date.now() - start, detail });
    process.stdout.write('PASS ' + name + '\n');
    return true;
  } catch (error) {
    const failure = { name, status: 'FAIL', ms: Date.now() - start, error: error.message, stack: error.stack };
    if (page && !page.isClosed()) {
      try { failure.screenshot = await capture(page, 'failure-' + results.checks.length); }
      catch (captureError) { failure.captureError = captureError.message; }
      try {
        if (await page.locator('#preview-dialog').evaluate((el) => el.open)) {
          await page.locator('.close-dialog').focus();
          await page.keyboard.press('Escape');
        }
      } catch {}
    }
    results.checks.push(failure);
    process.stdout.write('FAIL ' + name + ': ' + error.message + '\n');
    return false;
  }
}

function monitor(context, name, expectedURL, javaScriptDisabled = false) {
  const disabledScripts = new Set(production?.scripts || []);
  const diagnostic = { name, consoleErrors: [], consoleWarnings: [], hydrationMessages: [], pageErrors: [], requestFailures: [], httpErrors: [], expected: [] };
  context.on('page', (page) => {
    page.on('console', (message) => {
      const entry = { text: message.text(), url: message.location().url };
      if (/hydration (?:failed|mismatch)|hydrated but|server rendered HTML|did not match|minified React error/i.test(entry.text)) diagnostic.hydrationMessages.push(entry);
      if (message.type() === 'warning') diagnostic.consoleWarnings.push(entry);
      if (message.type() !== 'error') return;
      if (expectedURL && entry.url === expectedURL && BLOCKED_MESSAGES.has(entry.text)) diagnostic.expected.push({ type: 'console', ...entry });
      else diagnostic.consoleErrors.push(entry);
    });
    page.on('pageerror', (error) => diagnostic.pageErrors.push(error.message));
    page.on('requestfailed', (request) => {
      const entry = { url: request.url(), error: request.failure()?.errorText };
      if (javaScriptDisabled && entry.error === 'csp' && request.resourceType() === 'script' &&
          disabledScripts.has(entry.url)) diagnostic.expected.push({ type: 'disabled-JavaScript-module-preload', ...entry });
      else if (expectedURL && entry.url === expectedURL && request.resourceType() === 'script' &&
          BLOCKED_REASONS.has(entry.error)) diagnostic.expected.push({ type: 'request', ...entry });
      else diagnostic.requestFailures.push(entry);
    });
    page.on('response', (response) => {
      if (response.status() >= 400) diagnostic.httpErrors.push({ url: response.url(), status: response.status() });
    });
  });
  results.diagnostics.push(diagnostic);
  return diagnostic;
}

async function diagnosticCheck(diagnostic, page) {
  await check(diagnostic.name + ' / no unexpected console, page, request or HTTP errors', page, async () => {
    assert.deepEqual(diagnostic.consoleErrors, [], 'Browser console errors');
    assert.deepEqual(diagnostic.consoleWarnings, [], 'Browser console warnings');
    assert.deepEqual(diagnostic.hydrationMessages, [], 'React hydration diagnostics');
    assert.deepEqual(diagnostic.pageErrors, [], 'Uncaught page errors');
    assert.deepEqual(diagnostic.requestFailures, [], 'Failed browser requests');
    assert.deepEqual(diagnostic.httpErrors, [], 'HTTP >=400 responses');
    return { intentionalFailures: diagnostic.expected.length };
  });
}

async function contextFor(width, name, options = {}) {
  const { expectedURL, ...browserOptions } = options;
  const context = await browser.newContext({ viewport: { width, height: width < 851 ? 844 : 900 },
    deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', serviceWorkers: 'block', ...browserOptions });
  const diagnostic = monitor(context, name, expectedURL, browserOptions.javaScriptEnabled === false);
  const page = await context.newPage();
  if (browserOptions.javaScriptEnabled === false) noScriptPages.add(page);
  page.setDefaultTimeout(6000);
  return { context, page, diagnostic };
}

async function open(page, url = BASE, enhanced = true) {
  const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  assert.equal(response.status(), 200, 'Main document HTTP status');
  assert.match(await page.title(), /AI & Big Data Engineer/);
  if (enhanced) await page.waitForFunction(() => document.documentElement.dataset.enhanced === 'true', undefined, { timeout: 10000 });
  await settle(page);
}

function inspectProductionHTML({ html, baseURL }) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const url = (node, attr) => new URL(node.getAttribute(attr), baseURL).href;
  const text = (node) => {
    if (!node) return null;
    const copy = node.cloneNode(true);
    copy.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };
  const entries = [...doc.querySelectorAll('script[type="module"][src]')].map((node) => url(node, 'src'));
  const preloads = [...doc.querySelectorAll('link[rel="modulepreload"][href]')].map((node) => url(node, 'href'));
  const resources = [...doc.querySelectorAll('script[src], link[href], img[src], source[src], a[href]')].flatMap((node) => {
    const target = new URL(url(node, node.hasAttribute('src') ? 'src' : 'href'));
    return target.origin === new URL(baseURL).origin &&
      (target.pathname.startsWith('/yahya-portfolio/assets/') || target.pathname.startsWith('/yahya-portfolio/bundles/')) ? [target.href] : [];
  });
  return { entries, scripts: [...new Set([...entries, ...preloads])], resources: [...new Set(resources)],
    enhanced: doc.documentElement.getAttribute('data-enhanced'),
    sections: [...doc.querySelectorAll('main > section')].map((node) => node.id),
    title: text(doc.querySelector('#project-title')), category: text(doc.querySelector('#project-category')),
    description: text(doc.querySelector('#project-description')), decision: text(doc.querySelector('#project-decision span')),
    caseNotes: [...doc.querySelectorAll('#case-notes p')].map(text),
    directory: [...doc.querySelectorAll('#project-directory details')].map((node) => ({
      title: text(node.querySelector('summary')), summary: text(node.querySelector('p')),
      links: [...node.querySelectorAll('a[href]')].map((a) => url(a, 'href')),
    })), canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    socialURL: doc.querySelector('meta[property="og:url"]')?.getAttribute('content'),
  };
}

async function productionSuite() {
  const name = 'React production build';
  const { context, page, diagnostic } = await contextFor(1440, name);
  try {
    const ready = await check(name + ' / built entry and complete pre-rendered HTML', page, async () => {
      const response = await context.request.get(BASE, { maxRedirects: 0 });
      assert.equal(response.status(), 200, 'Production document HTTP status');
      assert.match(response.headers()['content-type'] || '', /^text\/html\b/i);
      const html = await response.text();
      const manifest = await page.evaluate(inspectProductionHTML, { html, baseURL: BASE });
      assert.equal(manifest.entries.length, 1, 'Expected one Vite production module entry');
      for (const script of manifest.scripts) {
        const url = new URL(script);
        assert.equal(url.origin, new URL(BASE).origin, 'Production scripts must be same-origin');
        assert(url.pathname.startsWith('/yahya-portfolio/bundles/') && /\/[^/]+-[\w-]{8,}\.js$/.test(url.pathname), 'Not a hashed built Vite script: ' + script);
      }
      assert.equal(manifest.enhanced, null, 'Static HTML must not claim hydration has run');
      assert.deepEqual(manifest.sections, SECTIONS, 'Missing pre-rendered page sections');
      assert.equal(manifest.title, projects.outreach.title);
      assert.equal(manifest.category, projects.outreach.category);
      assert.equal(manifest.description, clean(projects.outreach.description));
      assert.equal(manifest.decision, clean(projectDecisions.outreach));
      assert.deepEqual(manifest.caseNotes, caseNotes.outreach.map((item) => clean(item[1])));
      assert.deepEqual(manifest.directory.map((item) => item.title), IDS.slice(1).map((id) => projects[id].title));
      manifest.directory.forEach((item, index) => {
        assert.equal(item.summary, clean(projects[IDS[index + 1]].description), 'Static project summary: ' + item.title);
        assert.deepEqual(item.links, projects[IDS[index + 1]].links.map((link) => link[1]));
      });
      assert.equal(manifest.canonical, PUBLIC_URL);
      assert.equal(manifest.socialURL, PUBLIC_URL);
      production = manifest;
      results.production = { ...manifest, htmlSHA256: crypto.createHash('sha256').update(html).digest('hex'), assets: [] };
      return { entryURL: manifest.entries[0], preRenderedProjects: 1 + manifest.directory.length };
    });
    if (!ready) return false;
    await check(name + ' / every built reference and original source asset serves over HTTP', page, async () => {
      const originals = new Map(Object.entries(results.sourcesBefore).flatMap(([file, meta]) => {
        const asset = file.startsWith('assets/') ? file : file.startsWith('public/') ? file.slice(7) : null;
        return asset ? [[resolvedURL(asset), meta]] : [];
      }));
      const urls = [...new Set([...production.resources, ...production.scripts, ...originals.keys()])].sort();
      for (const url of urls) {
        const response = await context.request.get(url, { maxRedirects: 0 });
        assert.equal(response.status(), 200, 'Asset HTTP status: ' + url);
        const body = await response.body();
        const type = response.headers()['content-type'] || '';
        assert(body.length > 0, 'Empty asset: ' + url);
        assert(!/^text\/html\b/i.test(type), 'HTML fallback masquerading as an asset: ' + url);
        const extension = path.posix.extname(new URL(url).pathname);
        if (extension === '.js') assert.match(type, /^(?:text|application)\/(?:javascript|ecmascript)\b/i, url);
        if (extension === '.css') assert.match(type, /^text\/css\b/i, url);
        const sha256 = crypto.createHash('sha256').update(body).digest('hex');
        if (originals.has(url)) assert.equal(sha256, originals.get(url).sha256, 'Served asset differs from frozen source: ' + url);
        results.production.assets.push({ url, status: response.status(), contentType: type, bytes: body.length, sha256 });
      }
      return { resources: urls.length, originalAssets: originals.size };
    });
    await check(name + ' / hydration enables the pre-rendered default project', page, async () => {
      await open(page);
      assert.equal(await page.locator('#project-title').innerText(), projects.outreach.title);
      assert.equal(await page.locator('#project-directory details').count(), IDS.length - 1);
    });
    return true;
  } finally { await diagnosticCheck(diagnostic, page); await context.close(); }
}

async function noOverflow(page) {
  const geometry = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth, offenders: [...document.querySelectorAll('main *, header *, footer *')].filter((el) => {
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
    }).slice(0, 12).map((el) => ({ tag: el.tagName, id: el.id, class: el.getAttribute('class') })) }));
  assert(geometry.document <= geometry.viewport + 1 && geometry.body <= geometry.viewport + 1, JSON.stringify(geometry));
  return geometry;
}

async function choose(page, id) {
  if (page.viewportSize().width >= 851) await page.locator(`[data-project="${id}"]`).click();
  else await page.locator('#project-picker').selectOption(id);
  await page.waitForFunction((title) => document.querySelector('#project-title').textContent === title, projects[id].title);
  await settle(page);
}

async function allFilter(page) {
  await page.locator('[data-filter="all"]').click();
  await settle(page);
}

async function warmAndPause(page) {
  const pause = page.locator('.signal-pause');
  if (await pause.isVisible() && await pause.getAttribute('aria-pressed') !== 'true') await pause.click();
  for (const id of SECTIONS) {
    if (noScriptPages.has(page)) await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    else await page.locator('#' + id).scrollIntoViewIfNeeded();
    await settle(page);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await settle(page);
}

async function projectContract(page, id) {
  const data = projects[id];
  await choose(page, id);
  assert.equal(clean(await page.locator('#project-description').innerText()), clean(data.description));
  assert.equal(clean(await page.locator('#project-category').innerText()), clean(data.category));
  assert.equal(clean(await page.locator('#project-decision span').innerText()), clean(projectDecisions[id]));
  await page.locator('.engineering-notes summary').click();
  assert(await page.locator('.engineering-notes').evaluate((el) => el.open));
  assert.deepEqual((await page.locator('#case-notes p').allTextContents()).map(clean), caseNotes[id].map((item) => clean(item[1])));
  await page.locator('.engineering-notes summary').click();
  assert.equal(await page.locator('[data-project][aria-selected="true"]').getAttribute('data-project'), id);
  assert.equal(await page.locator('#project-picker').inputValue(), id);
  assert.equal(new URL(page.url()).searchParams.get('preview'), new URL(BASE).searchParams.get('preview'));
  assert.equal(new URL(page.url()).searchParams.get('project'), id === 'outreach' ? null : id);
  const links = await page.locator('#project-links a').evaluateAll((nodes) => nodes.map((a) => a.href));
  assert.deepEqual(links, data.links.map((link) => link[1]), 'Source-derived project links');
  assert(links.includes(REPOS[id]), 'Missing/wrong repository URL for ' + id);
  if (id === 'weather') assert(links.includes(ARTICLE), 'Missing/wrong weather article URL');
  if (id === 'outreach') assert(links.includes(YOUTUBE), 'Missing/wrong outreach YouTube URL');
  if (id === 'agents') assert(links.includes(VIMEO), 'Missing/wrong agents Vimeo URL');
  const buttons = page.locator('.stack-tool');
  assert.equal(await buttons.count(), data.stack.length);
  for (let i = 0; i < data.stack.length; i++) {
    await buttons.nth(i).click();
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.stack-tool[aria-pressed="true"]').count(), 1);
    assert.equal(clean(await page.locator('.stack-detail-label').innerText()), 'Implementation / ' + data.stack[i][0]);
    assert.equal(clean(await page.locator('#stack-detail p').innerText()), clean(data.stack[i][1]));
    const active = await page.locator('#project-flow li').evaluateAll((nodes) => nodes.flatMap((node, index) => node.classList.contains('active') ? [index] : []));
    assert.deepEqual(active, data.stages[i], id + ' active flow stages for tool ' + i);
    const detail = await page.locator('#stack-detail').innerText();
    await buttons.nth((i + 1) % data.stack.length).hover();
    assert.equal(await buttons.nth(i).getAttribute('aria-pressed'), 'true', 'Hover replaced clicked tool');
    assert.equal(await page.locator('#stack-detail').innerText(), detail, 'Hover replaced selected explanation');
  }
  await buttons.first().click();
  await noOverflow(page);
  return { tools: data.stack.length, links, flow: data.flow.length };
}

async function dialogContract(page) {
  const opener = page.locator('.preview-expand');
  await opener.click();
  assert(await page.locator('#preview-dialog').evaluate((el) => el.open && el.matches(':modal')));
  assert(await page.locator('#preview-dialog').evaluate((el) => el.contains(document.activeElement)), 'Dialog did not take focus');
  let chromeFocusTransitions = 0;
  for (const key of [...Array(5).fill('Tab'), ...Array(3).fill('Shift+Tab')]) {
    await page.keyboard.press(key);
    const state = await page.evaluate(() => ({
      inside: document.querySelector('#preview-dialog').contains(document.activeElement),
      browserChrome: document.activeElement === document.body && !document.hasFocus(),
      modal: document.querySelector('#preview-dialog').matches(':modal'),
      active: document.activeElement.tagName + '#' + document.activeElement.id,
    }));
    // Native Chrome can tab to browser chrome, not to the inert page behind the dialog.
    assert(state.modal && (state.inside || state.browserChrome), key + ' focused background page content: ' + JSON.stringify(state));
    if (state.browserChrome) chromeFocusTransitions++;
  }
  results.notes.push({ scenario: page.viewportSize().width + 'px modal keyboard', chromeFocusTransitions });
  await page.locator('.close-dialog').focus();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#preview-dialog').evaluate((el) => el.open), false);
  assert(await opener.evaluate((el) => el === document.activeElement), 'Escape did not restore preview opener focus');
}

async function signalAlignment(page) {
  await page.mouse.move(1, 1);
  await settle(page);
  const nodes = await page.locator('[data-signal-stage]').evaluateAll((elements) => elements.map((node) => {
    const index = node.querySelector('.node-index');
    const glyph = node.querySelector('.node-glyph');
    const range = document.createRange();
    range.selectNodeContents(index);
    const labelRect = index.getBoundingClientRect();
    const glyphRect = glyph.getBoundingClientRect();
    const trackRect = node.getBoundingClientRect();
    const textRects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    return { stage: node.dataset.signalStage, label: index.textContent.trim(),
      lines: new Set(textRects.map((rect) => Math.round(rect.top * 100))).size,
      fontSize: getComputedStyle(index).fontSize,
      labelRect: { x: labelRect.x, y: labelRect.y, width: labelRect.width, height: labelRect.height },
      glyphRect: { x: glyphRect.x, y: glyphRect.y, width: glyphRect.width, height: glyphRect.height },
      labelWithinTrack: labelRect.left >= trackRect.left - 1 && labelRect.right <= trackRect.right + 1,
    };
  }));
  assert.equal(nodes.length, 3, 'Expected three hero-stage glyphs');
  assert.deepEqual(nodes.map((node) => node.label), ['01 / INPUT', '02 / INTELLIGENCE', '03 / OUTPUT']);
  for (const node of nodes) {
    assert.equal(node.lines, 1, 'Wrapped hero index label: ' + JSON.stringify(node));
    assert.equal(node.fontSize, '10px', 'Hero index label font size changed');
    assert(node.labelWithinTrack, 'Hero index label overflows its track: ' + JSON.stringify(node));
  }
  const glyphTopDelta = Math.max(...nodes.map((node) => node.glyphRect.y)) - Math.min(...nodes.map((node) => node.glyphRect.y));
  assert(glyphTopDelta <= 1, 'Hero glyphs are vertically misaligned: ' + JSON.stringify({ glyphTopDelta, nodes }));
  return { glyphTopDelta, nodes };
}

async function heroContract(page) {
  assert.equal(await page.locator('[data-signal]').count(), 3);
  assert.equal(await page.locator('[data-signal-stage]').count(), 3);
  const details = [];
  for (const id of ['outreach', 'weather', 'symptom']) {
    await page.locator(`[data-signal="${id}"]`).click();
    assert.equal(await page.locator('[data-signal][aria-pressed="true"]').getAttribute('data-signal'), id);
    const labels = await page.locator('[data-signal-stage] strong').allTextContents();
    assert.deepEqual(labels, signalStudies[id].nodes.map((node) => node[0]));
    assert.equal(await page.locator('#signal-project-name').innerText(), signalStudies[id].name);
    for (let stage = 0; stage < 3; stage++) {
      await page.locator(`[data-signal-stage="${stage}"]`).click();
      const detail = await page.locator('#signal-detail').innerText();
      assert.equal(detail, signalStudies[id].nodes[stage][2]);
      await page.locator(`[data-signal-stage="${(stage + 1) % 3}"]`).hover();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(250);
      assert.equal(await page.locator('#signal-detail').innerText(), detail, 'Hover/timer replaced clicked stage');
      assert.equal(await page.locator('[data-signal-stage][aria-pressed="true"]').getAttribute('data-signal-stage'), String(stage));
    }
    await page.waitForTimeout(1100);
    assert.equal(await page.locator('[data-signal-stage][aria-pressed="true"]').getAttribute('data-signal-stage'), '2', 'Stage selection did not remain locked');
    assert.equal(await page.locator('#signal-case-link').getAttribute('data-project-link'), id);
    const target = new URL(await page.locator('#signal-case-link').getAttribute('href'), page.url());
    assert.equal(target.searchParams.get('project'), id);
    assert.equal(target.hash, '#projects');
    await page.locator('#signal-case-link').click();
    assert.equal(await page.locator('#project-title').innerText(), projects[id].title);
    assert.equal(new URL(page.url()).hash, '#projects');
    details.push({ study: id, labels });
  }
  await page.locator('[data-signal="outreach"]').click();
  await page.locator('[data-signal-stage="1"]').click();
  await allFilter(page);
  await choose(page, 'outreach');
  return details;
}

async function widthSuite(width) {
  const name = width + 'px';
  const { context, page, diagnostic } = await contextFor(width, name);
  try {
    if (!await check(name + ' / fresh-context boot and title', page, () => open(page))) return;
    await check(name + ' / keyboard skip link', page, async () => {
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('.skip-link').evaluate((el) => el === document.activeElement), true);
      await page.keyboard.press('Enter');
      assert.equal(new URL(page.url()).hash, '#main');
    });
    await check(name + ' / responsive project and navigation controls', page, async () => {
      assert.equal(await page.locator('.project-tabs').isVisible(), width >= 851);
      assert.equal(await page.locator('#project-picker').isVisible(), width < 851);
      assert.equal(await page.locator('.menu-toggle').isVisible(), width <= 600);
      assert.equal(await page.locator('#project-panel').evaluate((el) => el.tagName), 'DIV');
      assert.equal(await page.locator('#project-panel').getAttribute('role'), width >= 851 ? 'tabpanel' : 'region');
      assert.equal(await page.locator('#project-panel').getAttribute('tabindex'), width >= 851 ? '0' : null);
      return noOverflow(page);
    });
    await check(name + ' / native resume disclosure remains within viewport', page, async () => {
      const menu = page.locator('.resume-menu');
      await menu.locator('summary').click();
      try {
        assert(await menu.evaluate((el) => el.open));
        assert.equal(await page.locator('.resume-options a').count(), 2);
        await noOverflow(page);
        if ([390, 1440].includes(width)) await capture(page, `resume-open-${width}`, '#home');
      } finally {
        if (await menu.evaluate((el) => el.open)) await menu.locator('summary').click();
      }
    });
    await check(name + ' / real header hit targets and no hero-heading overlap', page, async () => {
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await settle(page);
      const header = await page.locator('.site-header').boundingBox();
      const title = await page.locator('.hero h1').boundingBox();
      assert(title.y >= header.y + header.height - 1, 'Fixed header overlaps the hero heading');
      const targets = page.locator('.site-header .brand, .site-header .theme-toggle, .site-header .menu-toggle, .site-header .header-cv, .site-header .main-nav a');
      for (let i = 0; i < await targets.count(); i++) {
        if (!await targets.nth(i).isVisible()) continue;
        const hit = await targets.nth(i).evaluate((el) => {
          const r = el.getBoundingClientRect(); const point = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return { reachable: point === el || el.contains(point), target: el.outerHTML.slice(0, 180), obstructedBy: point?.outerHTML.slice(0, 180) };
        });
        assert(hit.reachable, JSON.stringify(hit));
      }
      const alignment = width === 360 ? await signalAlignment(page) : undefined;
      await capture(page, `width-${width}-viewport`, undefined, true);
      return alignment;
    });
    await check(name + ' / hero studies, click-lock and project links', page, () => heroContract(page));
    await check(name + ' / pause control and settled section screenshots', page, async () => {
      const pause = page.locator('.signal-pause');
      await pause.click();
      assert.equal(await pause.getAttribute('aria-pressed'), 'true');
      await page.locator('.brand').first().focus();
      assert.equal(await page.locator('.route-trace').evaluate((el) => getComputedStyle(el).animationPlayState), 'paused');
      await warmAndPause(page);
      await capture(page, `width-${width}-full`);
      for (const id of SECTIONS) await capture(page, `width-${width}-${id}`, '#' + id);
    });
    for (const id of IDS) {
      await check(name + ' / project ' + id + ': links, every tool, hover and flow', page, () => projectContract(page, id));
      if ([390, 1440].includes(width)) await check(name + ' / project ' + id + ' screenshot', page, () => capture(page, `project-${width}-${id}`, '#projects'));
    }
    await check(name + ' / workflow image opens complete preview and restores focus', page, async () => {
      await choose(page, 'outreach');
      const imageButton = page.locator('.workflow-open');
      await imageButton.click();
      assert(await page.locator('#preview-dialog').evaluate((el) => el.open));
      assert.equal(await page.locator('#dialog-preview img').count(), 1);
      assert.equal(resolvedURL(await page.locator('#preview-source').getAttribute('href'), page.url()), resolvedURL('assets/outreach-company-qualification.png'));
      if ([390, 1440].includes(width)) await capture(page, `dialog-${width}-outreach`, '#preview-dialog');
      await page.keyboard.press('Escape');
      assert(await imageButton.evaluate((el) => el === document.activeElement));
    });
    await check(name + ' / project-specific tool selection survives switching', page, async () => {
      await choose(page, 'outreach'); await page.locator('.stack-tool').nth(1).click();
      await choose(page, 'weather'); await page.locator('.stack-tool').nth(2).click();
      await choose(page, 'outreach'); assert.equal(await page.locator('.stack-tool').nth(1).getAttribute('aria-pressed'), 'true');
      await choose(page, 'weather'); assert.equal(await page.locator('.stack-tool').nth(2).getAttribute('aria-pressed'), 'true');
    });
    await check(name + ' / all five filters and picker consistency', page, async () => {
      for (const filter of ['all', 'automation', 'ml', 'genai', 'cloud']) {
        await page.locator(`[data-filter="${filter}"]`).click();
        const expected = IDS.filter((id) => filter === 'all' || projects[id].categories.includes(filter));
        const visible = await page.locator('[data-project]').evaluateAll((nodes) => nodes.filter((el) => !el.hidden).map((el) => el.dataset.project));
        assert.deepEqual(visible, expected);
        assert.deepEqual(await page.locator('#project-picker option').evaluateAll((nodes) => nodes.map((el) => el.value)), expected);
        assert.equal(Number(await page.locator('#project-count').innerText()), expected.length);
        assert.equal(await page.locator('[data-filter][aria-pressed="true"]').getAttribute('data-filter'), filter);
        assert(expected.includes(await page.locator('#project-picker').inputValue()));
      }
      await allFilter(page);
    });
    await check(name + ' / keyboard project navigation', page, async () => {
      await choose(page, 'outreach');
      if (width >= 851) {
        await page.locator('[data-project="outreach"]').focus();
        for (const [key, id] of [['ArrowRight', 'weather'], ['ArrowLeft', 'outreach'], ['End', 'rag'], ['Home', 'outreach']]) {
          await page.keyboard.press(key);
          assert.equal(await page.locator('[data-project][aria-selected="true"]').getAttribute('data-project'), id);
          assert(await page.locator(`[data-project="${id}"]`).evaluate((el) => el === document.activeElement));
        }
        await page.keyboard.press('Tab');
        assert(await page.locator('#project-panel').evaluate((el) => el.contains(document.activeElement)), 'Tab did not enter the project content');
      } else {
        await page.locator('#project-picker').focus();
        await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter');
        assert.equal(await page.locator('#project-picker').inputValue(), 'weather');
        assert.equal(await page.locator('#project-title').innerText(), projects.weather.title);
      }
    });
    await check(name + ' / forecast End t+24, dialog Escape and focus restoration', page, async () => {
      await choose(page, 'weather');
      const slider = page.locator('#project-preview input[type="range"]');
      const before = await page.locator('#project-preview .forecast-marker').getAttribute('cx');
      await slider.focus(); await page.keyboard.press('End');
      assert.equal(await slider.inputValue(), '24');
      assert.match(await page.locator('#project-preview output').innerText(), /^t\+24\s*\//);
      assert.equal(await page.locator('#project-preview output').innerText(), `t+24 / ${sampleForecast[23].toFixed(1)} C`);
      assert.notEqual(await page.locator('#project-preview .forecast-marker').getAttribute('cx'), before);
      if ([390, 1440].includes(width)) {
        await capture(page, `forecast-${width}-t24`, '#project-preview');
        await page.locator('.preview-expand').click();
        assert.equal(await page.locator('#dialog-preview input[type="range"]').inputValue(), '24');
        await capture(page, `dialog-${width}-weather`, '#preview-dialog');
        await page.keyboard.press('Escape');
      }
      await dialogContract(page);
    });
    if (width <= 600) await check(name + ' / mobile menu Escape restores focus and link closes menu', page, async () => {
      const toggle = page.locator('.menu-toggle');
      await toggle.click();
      assert(await page.locator('.main-nav').evaluate((el) => el.classList.contains('is-open')));
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
      assert(await page.locator('.main-nav a').first().evaluate((el) => el === document.activeElement), 'Opening menu did not focus its first link');
      await page.locator('.main-nav a').first().focus();
      await page.keyboard.press('Tab');
      assert(await page.locator('.main-nav').evaluate((el) => el.contains(document.activeElement)));
      await page.keyboard.press('Escape');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
      assert.equal(await page.locator('.main-nav').isVisible(), false);
      assert(await toggle.evaluate((el) => el === document.activeElement));
      await page.keyboard.press('Enter');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'Keyboard Enter did not open the menu');
      assert(await page.locator('.main-nav a').first().evaluate((el) => el === document.activeElement));
      await page.keyboard.press('Escape');
      assert(await toggle.evaluate((el) => el === document.activeElement));
      await toggle.locator('svg').click();
      assert.equal(await toggle.getAttribute('aria-expanded'), 'true', 'Explicit SVG click did not open the menu');
      await page.locator('.main-nav a[href="#about"]').click();
      assert.equal(new URL(page.url()).hash, '#about');
      assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    });
    await check(name + ' / theme persists through reload and a new page', page, async () => {
      await page.locator('.theme-toggle').click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      assert.equal(await page.locator('.theme-toggle').getAttribute('aria-label'), 'Switch to light mode');
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForFunction(() => document.documentElement.dataset.enhanced === 'true');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      const other = await context.newPage();
      await open(other);
      assert.equal(await other.locator('html').getAttribute('data-theme'), 'dark');
      await other.close();
      if ([390, 1440].includes(width)) {
        await warmAndPause(page); await capture(page, `dark-${width}-full`);
        await choose(page, 'weather'); await capture(page, `dark-${width}-weather`, '#projects');
      }
      return noOverflow(page);
    });
    await check(name + ' / Upwork URL consistency and valid named controls', page, async () => {
      const links = await page.locator('a[href*="upwork.com"]').evaluateAll((nodes) => nodes.map((el) => el.href));
      assert(links.length >= 2);
      assert(links.every((href) => href === UPWORK), JSON.stringify(links));
      const profiles = await page.locator('.social-links a').evaluateAll((nodes) => nodes.map((el) => el.href));
      for (const profile of PROFILES) assert.equal(profiles.filter((href) => href === profile).length, 2, 'Original professional profile links: ' + profile);
      const nameless = await page.locator('button, input, select').evaluateAll((nodes) => nodes.filter((el) => {
        const s = getComputedStyle(el); if (s.display === 'none' || !el.getClientRects().length) return false;
        return !(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.textContent.trim() || el.labels?.length);
      }).map((el) => el.outerHTML));
      assert.deepEqual(nameless, []);
    });
  } finally {
    await diagnosticCheck(diagnostic, page);
    await context.close();
  }
}

async function deepLinkSuite(width) {
  const name = width + 'px deep link';
  const { context, page, diagnostic } = await contextFor(width, name);
  try {
    await check(name + ' / weather query loads, reloads and responds to history', page, async () => {
      const url = new URL(BASE); url.searchParams.set('project', 'weather');
      await open(page, url.href);
      assert.equal(await page.locator('#project-title').innerText(), projects.weather.title);
      assert.equal(await page.locator('#project-picker').inputValue(), 'weather');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light', 'Fresh context unexpectedly retained another context theme');
      await choose(page, 'agents'); await page.reload({ waitUntil: 'networkidle' });
      await page.waitForFunction(() => document.documentElement.dataset.enhanced === 'true');
      assert.equal(await page.locator('#project-title').innerText(), projects.agents.title);
      await page.evaluate(() => { const u = new URL(location.href); u.searchParams.set('project', 'weather'); history.pushState(null, '', u); });
      await page.goBack({ waitUntil: 'domcontentloaded' });
      assert.equal(await page.locator('#project-title').innerText(), projects.agents.title);
      await page.goForward({ waitUntil: 'domcontentloaded' });
      assert.equal(await page.locator('#project-title').innerText(), projects.weather.title);
      await capture(page, `deep-link-${width}-weather`, '#projects');
      return noOverflow(page);
    });
    await check(name + ' / unknown project query falls back without crash', page, async () => {
      const url = new URL(BASE); url.searchParams.set('project', 'unknown-qa-project');
      await open(page, url.href);
      assert.equal(await page.locator('#project-title').innerText(), projects.outreach.title);
    });
    await check(name + ' / modified project link opens the real target without mutating current selection', page, async () => {
      await page.locator('[data-signal="weather"]').click();
      const originalURL = page.url();
      const [popup] = await Promise.all([
        context.waitForEvent('page', { timeout: 10000 }),
        page.locator('#signal-case-link').click({ modifiers: ['Control'] }),
      ]);
      try {
        await popup.waitForLoadState('networkidle');
        await popup.waitForFunction(() => document.documentElement.dataset.enhanced === 'true');
        assert.equal(new URL(popup.url()).searchParams.get('project'), 'weather');
        assert.equal(await popup.locator('#project-title').innerText(), projects.weather.title);
        assert.equal(page.url(), originalURL);
        assert.equal(await page.locator('#project-title').innerText(), projects.outreach.title);
      } finally { await popup.close(); }
    });
    await check(name + ' / keyboard cross-links focus destination and next Tab, including same-selected', page, async () => {
      await allFilter(page);
      await page.locator('[data-signal="weather"]').click();
      const disclosure = page.locator('#expertise details').first();
      const wasOpen = await disclosure.evaluate((el) => el.open);
      const tested = [];
      try {
        if (!wasOpen) {
          await disclosure.locator('summary').focus();
          await page.keyboard.press('Enter');
          assert(await disclosure.evaluate((el) => el.open));
        }
        for (const [selector, id] of [
          ['#signal-case-link', 'weather'],
          ['#expertise [data-project-link="symptom"]', 'symptom'],
          ['#about [data-project-link="weather"]', 'weather'],
        ]) {
          await choose(page, 'outreach');
          for (const sameSelected of [false, true]) {
            const link = page.locator(selector);
            await link.scrollIntoViewIfNeeded();
            await link.focus();
            assert(await link.evaluate((el) => el === document.activeElement), 'Cross-link did not receive keyboard focus');
            await page.keyboard.press('Enter');
            await page.waitForFunction((title) => document.querySelector('#project-title').textContent === title, projects[id].title);
            const title = page.locator('#project-title');
            assert.equal(await title.getAttribute('tabindex'), '-1', 'Destination heading must be programmatically focusable');
            assert(await title.evaluate((el) => el === document.activeElement), `${selector}: destination did not receive focus (same-selected: ${sameSelected})`);
            assert.equal(await page.locator('#project-picker').inputValue(), id);
            assert.equal(new URL(page.url()).searchParams.get('project'), id);
            assert.equal(new URL(page.url()).hash, '#projects');
            await page.keyboard.press('Tab');
            const next = page.locator('#project-links a').first();
            assert(await next.evaluate((el) => el === document.activeElement), `${selector}: Tab did not continue into destination content`);
            assert.equal(resolvedURL(await next.getAttribute('href'), page.url()), REPOS[id]);
            tested.push({ selector, id, sameSelected });
            await settle(page);
          }
        }
        return tested;
      } finally {
        if (!wasOpen && await disclosure.evaluate((el) => el.open)) {
          await disclosure.locator('summary').focus();
          await page.keyboard.press('Enter');
        }
        await choose(page, 'outreach');
      }
    });
    await check(name + ' / copied project URLs reopen every selected case', page, async () => {
      const other = await context.newPage();
      try {
        const copied = [];
        for (const id of IDS) {
          await choose(page, id);
          const url = page.url();
          await open(other, url);
          assert.equal(await other.locator('#project-title').innerText(), projects[id].title);
          assert.equal(await other.locator('#project-picker').inputValue(), id);
          assert.equal(new URL(other.url()).pathname, '/yahya-portfolio/');
          assert.equal(new URL(other.url()).searchParams.get('project'), id === 'outreach' ? null : id);
          copied.push({ id, url });
        }
        await choose(page, 'outreach');
        return copied;
      } finally { await other.close(); }
    });
    await check(name + ' / print hides enhanced controls and retains static project directory', page, async () => {
      await page.emulateMedia({ media: 'print' });
      try {
        for (const selector of ['.project-tabs', '.mobile-project-picker', '.filters', '.menu-toggle', '.theme-toggle', '.site-header']) {
          assert.equal(await page.locator(selector).isVisible(), false, 'Print still exposes ' + selector);
        }
        assert.equal(await page.locator('#project-directory').isVisible(), true);
        await capture(page, `print-${width}-full`);
      } finally { await page.emulateMedia({ media: 'screen' }); }
    });
  } finally { await diagnosticCheck(diagnostic, page); await context.close(); }
}

async function reducedSuite(width) {
  const name = width + 'px reduced motion';
  const { context, page, diagnostic } = await contextFor(width, name, { reducedMotion: 'reduce' });
  try {
    await check(name + ' / no running animation, controls still work', page, async () => {
      await open(page);
      assert(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
      assert.equal(await page.locator('.route-trace').evaluate((el) => getComputedStyle(el).animationName), 'none');
      assert.equal(await page.locator('.signal-pause').isVisible(), false);
      await page.locator('[data-signal="weather"]').click();
      await choose(page, 'weather');
      await page.locator('.stack-tool').nth(1).click();
      assert.equal(await page.locator('.stack-tool').nth(1).getAttribute('aria-pressed'), 'true');
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.id || 'WAAPI'));
      assert.deepEqual(running, []);
      await capture(page, `reduced-${width}-hero`, '#home');
      await capture(page, `reduced-${width}-weather`, '#projects');
      return noOverflow(page);
    });
  } finally { await diagnosticCheck(diagnostic, page); await context.close(); }
}

async function fallbackSuite(width, blocked) {
  const name = width + 'px ' + (blocked ? 'blocked module' : 'no JavaScript');
  const expectedURL = blocked ? production.entries[0] : undefined;
  const { context, page, diagnostic } = await contextFor(width, name,
    blocked ? { expectedURL } : { javaScriptEnabled: false });
  try {
    if (blocked) await context.route((url) => url.href === expectedURL, (route) => route.abort('blockedbyclient'));
    await check(name + ' / static navigation, all project summaries and native disclosures', page, async () => {
      await open(page, BASE, false);
      assert.equal(await page.locator('html').getAttribute('data-enhanced'), null);
      assert.equal(await page.locator('#project-directory').isVisible(), true);
      assert.equal(await page.locator('#project-directory details').count(), 5);
      assert.equal(await page.locator('.main-nav').isVisible(), true);
      assert.equal(await page.locator('.menu-toggle').isVisible(), false);
      assert.equal(await page.locator('.theme-toggle').isVisible(), false);
      assert.equal(await page.locator('#project-picker').isVisible(), false);
      assert.equal(await page.locator('.filters').isVisible(), false);
      assert.equal(await page.locator('.stack-tool').count(), 0);
      assert.equal(clean(await page.locator('#project-title').innerText()), projects.outreach.title);
      assert.equal(clean(await page.locator('#project-description').innerText()), clean(projects.outreach.description));
      assert.equal(clean(await page.locator('#project-decision span').innerText()), clean(projectDecisions.outreach));
      assert.deepEqual((await page.locator('#case-notes p').allTextContents()).map(clean), caseNotes.outreach.map((item) => clean(item[1])));
      for (let i = 0; i < 5; i++) {
        const details = page.locator('#project-directory details').nth(i);
        assert.equal(clean(await details.locator('summary').innerText()), projects[IDS[i + 1]].title);
        await details.locator('summary').focus();
        await page.keyboard.press('Enter');
        assert(await details.evaluate((el) => el.open));
        const paragraphs = details.locator('p');
        assert(await paragraphs.count() > 0, 'Missing static project description');
        for (let p = 0; p < await paragraphs.count(); p++) assert(await paragraphs.nth(p).isVisible());
        assert.equal(resolvedURL(await details.locator('a').first().getAttribute('href'), page.url()), REPOS[IDS[i + 1]]);
      }
      await page.locator('.resume-menu summary').focus();
      await page.keyboard.press('Enter');
      assert(await page.locator('.resume-menu').evaluate((el) => el.open));
      assert.equal(await page.locator('.resume-options a').count(), 2);
      await page.locator('.main-nav a[href="#contact"]').focus();
      await page.keyboard.press('Enter');
      assert.equal(new URL(page.url()).hash, '#contact');
      await warmAndPause(page);
      await capture(page, `fallback-${width}-${blocked ? 'blocked-module' : 'no-js'}-full`);
      await capture(page, `fallback-${width}-${blocked ? 'blocked-module' : 'no-js'}-projects`, '#projects');
      if (blocked) assert(diagnostic.expected.some((entry) => entry.type === 'request' && entry.url === expectedURL), 'Built entry module was not actually blocked');
      const enabledStages = await page.locator('[data-signal-stage]').evaluateAll((nodes) => nodes.filter((el) => !el.disabled).length);
      results.observations.push({ scenario: name, enabledStaticHeroStageButtons: enabledStages });
      return noOverflow(page);
    });
  } finally { await diagnosticCheck(diagnostic, page); await context.close(); }
}

async function pdfSuite() {
  const name = 'CV URL GET';
  const { context, page, diagnostic } = await contextFor(1440, name);
  try {
    await check(name + ' / both resume targets, PDF MIME and signature', page, async () => {
      await open(page);
      const observed = [];
      const links = await page.locator('a[href]').evaluateAll((nodes) => nodes.map((a) => a.href));
      for (const file of PDFS) {
        const url = resolvedURL(file);
        assert(links.filter((href) => href === url).length >= 2, 'Missing repeated resolved CV target ' + url);
        const response = await context.request.get(url, { maxRedirects: 0 });
        assert.equal(response.status(), 200);
        assert.match(response.headers()['content-type'] || '', /^application\/pdf\b/i);
        const body = await response.body();
        assert.equal(body.subarray(0, 5).toString('ascii'), '%PDF-');
        observed.push({ file, url, publicURL: resolvedURL(file, PUBLIC_URL), status: response.status(), contentType: response.headers()['content-type'], bytes: body.length });
      }
      return observed;
    });
  } finally { await diagnosticCheck(diagnostic, page); await context.close(); }
}

async function writeReport() {
  results.finished = new Date().toISOString();
  results.sourcesAfter = await sourceManifest().catch((error) => { results.manifestError = error.message; return {}; });
  const files = new Set([...Object.keys(results.sourcesBefore || {}), ...Object.keys(results.sourcesAfter)]);
  results.changedSources = [...files].filter((file) => results.sourcesBefore?.[file]?.sha256 !== results.sourcesAfter[file]?.sha256).sort();
  const manifestFailed = !results.sourcesBefore || results.manifestError || results.changedSources.length > 0;
  results.checks.push({ name: 'Frozen application source/assets manifest unchanged', status: manifestFailed ? 'FAIL' : 'PASS',
    ...(manifestFailed ? { error: results.manifestError || 'Application files added, changed or removed during QA: ' + results.changedSources.join(', ') } : {}), detail: results.changedSources });
  results.passed = results.checks.filter((item) => item.status === 'PASS').length;
  results.failed = results.checks.filter((item) => item.status === 'FAIL').length;
  await fs.writeFile(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2) + '\n');
  const history = [];
  for (const entry of await fs.readdir(path.dirname(OUT), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    try { const past = JSON.parse(await fs.readFile(path.join(path.dirname(OUT), entry.name, 'results.json'), 'utf8')); history.push(past); }
    catch {
      try {
        const past = JSON.parse(await fs.readFile(path.join(path.dirname(OUT), entry.name, 'interrupted.json'), 'utf8'));
        past.screenshots = (await fs.readdir(path.join(path.dirname(OUT), entry.name))).filter((file) => file.endsWith('.png'));
        history.push(past);
      } catch {}
    }
  }
  history.sort((a, b) => a.started.localeCompare(b.started));
  const failures = results.checks.filter((item) => item.status === 'FAIL');
  const lines = ['# React Production QA', '', `Latest run: ${results.runID}. Target: ${BASE}`, '',
    '## Results', '', `- ${results.passed} checks passed; ${results.failed} failed; ${results.screenshots.length} settled screenshots.`,
    `- Chrome: ${results.browserVersion || 'launch unavailable'}; Node ${results.nodeVersion}. Fresh isolated contexts; viewport widths ${WIDTHS.join(', ')}px.`,
    '- Desktop project controls apply at >=851px; mobile project picker below. The source uses a separate <=600px menu breakpoint.',
    '- All interaction assertions run before screenshot animation suppression. Captures wait for fonts, finite animations and stable geometry; the hero is paused through its real control for standard screenshots. Playwright disables remaining animation only during capture.',
    '- Capture-only exclusion: section/project/preview screenshots temporarily hide .site-header with Playwright screenshot style (visibility:hidden, layout preserved) to avoid a fixed-header stitching artifact. The style is automatically removed after capture. Full-page shots and all keyboard, responsive, overflow and overlap checks keep the actual header.',
    '- Screenshots are evidence, not an automated aesthetic or complete accessibility certification. These are responsive desktop-browser viewports, not physical-device emulation.',
    '- External links are checked for exact destinations, not remote availability/playback. CV tests check GET status, MIME, signature and link paths only; no CV content is asserted.',
    `- Hashed built entry discovered from the original production HTML under the configured bundles/ directory: ${production?.entries[0] || 'unavailable; production preflight failed'}. Blocked-module scenarios abort only this exact URL, including origin and query. Only its script request and exact resource console message for net::ERR_BLOCKED_BY_CLIENT or net::ERR_BLOCKED_BY_CLIENT.Inspector are expected.`,
    '- With javaScriptEnabled:false only, Chromium may report csp for script preloads. Only exact same-origin entry/modulepreload URLs discovered from production HTML and that exact reason are expected. Native disclosures use focus/Enter. No-JavaScript capture scrolling uses direct instant DOM scroll and page clips because the utility-world stability RAF can be disabled; this does not bypass behavior assertions.',
    '- Console warnings, hydration mismatch/recovery diagnostics, uncaught exceptions, unexpected failed requests and HTTP >=400 responses fail in every context. There is no React-specific diagnostic suppression.',
    `- Source/assets changed during this run: ${results.changedSources.length ? results.changedSources.join(', ') + '. This fails the frozen-manifest acceptance check.' : 'none of the ' + Object.keys(results.sourcesBefore || {}).length + ' tracked application source/assets files.'}`, '',
    '## Failures', ''];
  if (!failures.length) lines.push('No failures observed in the latest run.');
  for (const failure of failures) {
    lines.push(`- **${failure.name}**: ${failure.error.replace(/\n/g, ' ').slice(0, 1400)}`);
    if (failure.screenshot) lines.push(`  Evidence: [failure screenshot](../${failure.screenshot}).`);
  }
  lines.push('', '## Coverage', '',
    '- All 165 original baseline checks retained, plus production HTML/bundle discovery, pre-rendered typed content, canonical/public URL preservation, HTTP/hash checks for original assets and built HTML references, initial hydration, copied project URLs, and keyboard cross-link destination focus (173 scheduled checks).',
    '- Six widths: fresh boot/title, actual Tab-to-skip behavior, responsive controls, closed/open-resume horizontal overflow, real-header hit targets/hero-heading overlap, all three hero studies, all nine stage clicks, hover-resistant stage locking, project links, animation pause, actual viewport/full-page and five major sections.',
    '- At 360px, all three hero index labels must remain single-line at the original 10px font size and fit their tracks; the three glyph top positions must align within 1px after fonts and hover transitions settle. These assertions are part of the existing layout check, preserving the 173-check total.',
    '- Every project at every width: exact repository/secondary URLs, displayed key decision and native engineering-notes disclosure, every technology button, unique aria-pressed selection, click-resistant-to-hover detail, source-derived active flow indices, remembered selection and all filters.',
    '- Keyboard: desktop ArrowLeft/ArrowRight/Home/End tabs and Tab into content; compact native select; forecast End to t+24; modal exclusion of background page content and Escape/opener restoration; mobile menu default center click, explicit SVG click, Enter open, first-link focus, Tab/Escape/focus restoration and link dismissal. Native Chrome may focus browser chrome at the end of a modal tab cycle; body as activeElement with document.hasFocus() false is recorded, not misclassified as a page escape.',
    '- Theme persistence through reload and a second page; dark full-page/project screenshots at 390/1440px; fresh-context light defaults.',
    '- Deep weather query, selected-project reload, popstate back/forward, unknown query fallback, real modified-click project targets, copied URLs for every case, print fallbacks, reduced motion, no JavaScript and blocked production entry at 390/1440px.',
    '- At both 390px and 1440px, Enter on hero/capabilities/about project cross-links must focus the committed project heading with tabindex=-1; the next Tab must reach that project\'s primary repository link. Every cross-link is repeated while its project is already selected. These assertions use actual keyboard input, not synthetic click dispatch.',
    '- Unexpected console warnings/errors, hydration/page/request/HTTP errors checked separately for every context. PDF GET validates both original paths using resolved URLs, independent of native href spelling. React/config/build source and original assets are hashed before/after, including additions/removals; legacy script.js and js/ files are not tracked. No app, asset, deployment or remote account changes.', '',
    '## Run History', '', '| Run | Passed | Failed | Screenshots |', '| --- | ---: | ---: | ---: |');
  for (const past of history) lines.push(`| [${past.runID}](../qa/artifacts/${past.runID}/${past.status === 'interrupted' ? 'interrupted' : 'results'}.json) | ${past.passed} | ${past.failed} | ${past.screenshots.length} |`);
  lines.push('', 'Rows from harness revisions 1-3 describe the former static application, not React production acceptance. The static baseline was 165/165 checks and 82 screenshots.');
  if (history.some((past) => past.testRevision === 4 || past.testRevision === 5)) lines.push('', 'React harness revisions 4-5 exposed runner assumptions, not established app defects: revision 4 expected the Vite default assets/ directory instead of the configured bundles/, and revision 5 did not recognize Chrome\'s exact net::ERR_BLOCKED_BY_CLIENT.Inspector reason for an intentionally aborted script. Revision 6 validates the configured hashed bundle path and accepts only the two exact block reasons for the exact discovered entry URL. The superseded evidence is retained above.');
  if (history.some((past) => !past.testRevision || past.status === 'interrupted')) lines.push('', 'The initial run used revision 1 of the QA harness and was interrupted in the no-JavaScript scenario: its requestAnimationFrame settle callback could not run with page JavaScript disabled. Earlier failures also misclassified native browser-chrome focus as a modal escape, causing blocked-dialog follow-on failures; project-copy comparisons encountered source changes mid-run. These were harness/source-race observations, not established app defects. The final run uses bounded Node-side settling, distinguishes browser chrome from background content, closes dialogs after failed checks and excludes the fixed header only during section capture. It supersedes the incomplete initial run.');
  lines.push('', '## Screenshots', '', '| Capture | Width | Evidence |', '| --- | ---: | --- |');
  for (const shot of results.screenshots) lines.push(`| ${shot.name} | ${shot.width} | [PNG](../${shot.path}) |`);
  lines.push('', '## Observations', '', ...results.observations.map((item) => `- ${item.scenario}: ${item.enabledStaticHeroStageButtons} enabled hero-stage buttons in the static fallback. Static project summaries/navigation were tested separately; no JavaScript behavior is implied.`),
    ...results.notes.map((item) => `- ${item.scenario}: ${item.chromeFocusTransitions} native browser-chrome focus transitions; no background-content focus allowed.`), '',
    '## Reproduce', '', '```powershell', 'npm ci', 'npm run build', 'npm run preview -- --port 4173 --strictPort', '# In another terminal, only after the build owner confirms production readiness:', 'node tests/portfolio-qa.cjs --label=react-production', '```', '',
    'Use Node 24.22.3 (native file-URL TypeScript imports), the locked local playwright-core dependency, and an existing Chrome installation. No browser download is used. Optional PORTFOLIO_QA_URL and PORTFOLIO_QA_CHROME override the production-preview URL and Chrome binary. Linux defaults to /usr/bin/google-chrome. Keep /yahya-portfolio/ in the target path.', '',
    'Only tests/portfolio-qa.cjs, docs/QA-REACT.md and qa/artifacts outputs belong to this QA task. docs/QA-AUTOMATED.md remains the historical static QA report. App-source hashes, production asset HTTP/hash results and raw diagnostics are in each results.json.', '');
  await fs.mkdir(path.join(ROOT, 'docs'), { recursive: true });
  await fs.writeFile(path.join(ROOT, 'docs', 'QA-REACT.md'), lines.join('\n'));
  process.stdout.write(`\nRESULT ${results.passed} passed / ${results.failed} failed / ${results.screenshots.length} screenshots\nARTIFACTS ${OUT}\n`);
  process.exitCode = results.failed ? 1 : 0;
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  try {
    results.sourcesBefore = await sourceManifest();
    ({ projects, sampleForecast } = await sourceData('src/data/projects.ts'));
    ({ signalStudies, projectDecisions, caseNotes } = await sourceData('src/data/case-notes.ts'));
    const { projectIds } = await sourceData('src/data/types.ts');
    const config = await sourceData('src/config.ts');
    assert.equal(config.PUBLIC_URL, PUBLIC_URL, 'Original public URL changed');
    assert.equal(config.BASE_PATH, '/yahya-portfolio/', 'Production base changed');
    assert.equal(new URL(BASE).pathname, config.BASE_PATH, 'QA target must use the production base');
    assert.deepEqual(projectIds, IDS, 'Typed project IDs changed; inspect the contract');
    assert.deepEqual(Object.keys(projects), IDS, 'Source project inventory changed; inspect the contract');
    assert.equal(sampleForecast.length, 24, 'Source forecast must retain 24 hourly predictions');
    browser = await chromium.launch({ executablePath: CHROME, headless: true });
    results.browserVersion = browser.version();
    if (!await productionSuite()) throw new Error('Production HTML preflight failed; confirm the React build/preview is ready.');
    for (const width of WIDTHS) await widthSuite(width);
    for (const width of [390, 1440]) {
      await deepLinkSuite(width);
      await reducedSuite(width);
      await fallbackSuite(width, false);
      await fallbackSuite(width, true);
    }
    await pdfSuite();
  } catch (error) {
    results.checks.push({ name: 'Suite infrastructure', status: 'FAIL', error: error.message, stack: error.stack });
    process.stderr.write(error.stack + '\n');
  } finally {
    if (browser) await browser.close();
    await writeReport();
  }
}

if (require.main === module) main().catch((error) => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
