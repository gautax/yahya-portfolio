const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
let PNG;
try {
  PNG = require("pngjs").PNG;
} catch {
  PNG = require(
    process.env.PORTFOLIO_QA_PNGJS ||
      "C:/Users/pc/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs",
  ).PNG;
}
const ROOT = path.resolve(__dirname, "..");
const BASE =
  process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:4173/yahya-portfolio/";
const OUT = path.join(
  ROOT,
  "qa/artifacts/lab-studio",
  new Date().toISOString().replace(/[:.]/g, "-") + "-qa",
);
const report = {
  started: new Date().toISOString(),
  base: BASE,
  checks: [],
  screenshots: [],
  diagnostics: [],
};
const hash = (data) => crypto.createHash("sha256").update(data).digest("hex");
const clean = (text) => text.replace(/\s+/g, " ").trim();
const canvasCapture = {
  style:
    ".studio-header,.hero-copy,.hero-bottom,.hero-location,.skip-link{visibility:hidden!important}",
};
let browser, projects, sampleForecast, fixture;
async function check(name, run) {
  try {
    const detail = await run();
    report.checks.push({ name, status: "PASS", detail });
    console.log("PASS", name);
  } catch (error) {
    report.checks.push({
      name,
      status: "FAIL",
      error: error.message,
      stack: error.stack,
    });
    console.log("FAIL", name, error.message);
  }
}
async function manifest() {
  async function walk(dir) {
    const out = [];
    for (const item of await fs.readdir(path.join(ROOT, dir), {
      withFileTypes: true,
    })) {
      const file = path.posix.join(dir, item.name);
      out.push(...(item.isDirectory() ? await walk(file) : [file]));
    }
    return out;
  }
  const out = {};
  for (const file of [
    "index.html",
    "styles.css",
    "package.json",
    "package-lock.json",
    "vite.config.ts",
    ".github/workflows/pages.yml",
    ...(await walk("src")),
    ...(await walk("assets")),
    ...(await walk("scripts")),
  ].sort())
    out[file] = hash(await fs.readFile(path.join(ROOT, file)));
  return out;
}
async function shot(page, name, selector) {
  await page.waitForTimeout(400);
  const options = {
    path: path.join(OUT, name + ".png"),
    animations: "disabled",
    style: ".artifact-window{transform:none!important}",
  };
  if (selector)
    await page.locator(selector).screenshot({
      ...options,
      style: options.style + ".studio-header{visibility:hidden!important}",
    });
  else await page.screenshot({ ...options, fullPage: name.includes("full") });
  report.screenshots.push(name + ".png");
}
function inspect(buffer) {
  const png = PNG.sync.read(buffer);
  let count = 0,
    minX = png.width,
    maxX = 0,
    minY = png.height,
    maxY = 0;
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4;
      if (
        png.data[i + 3] > 100 &&
        Math.max(png.data[i], png.data[i + 1], png.data[i + 2]) > 70
      ) {
        count++;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  return {
    coverage: count / (png.width * png.height),
    width: png.width,
    height: png.height,
    minX,
    maxX,
    minY,
    maxY,
  };
}
async function newPage(width, options = {}, blocked) {
  const context = await browser.newContext({
    viewport: { width, height: width === 768 ? 1024 : width < 700 ? 844 : 900 },
    ...options,
  });
  const page = await context.newPage();
  const diagnostic = { width, options, errors: [], network: [] };
  page.on("pageerror", (e) => diagnostic.errors.push(e.message));
  page.on("console", (m) => {
    if (
      ["error", "warning"].includes(m.type()) &&
      !(
        blocked &&
        m.location().url === blocked &&
        /ERR_BLOCKED_BY_CLIENT/.test(m.text())
      )
    )
      diagnostic.errors.push(m.text());
  });
  page.on("requestfailed", (r) => {
    if (
      blocked === r.url() &&
      /ERR_BLOCKED_BY_CLIENT/.test(r.failure()?.errorText || "")
    )
      return;
    if (
      options.javaScriptEnabled === false &&
      r.resourceType() === "script" &&
      r.url().startsWith(BASE)
    )
      return;
    diagnostic.network.push({ url: r.url(), error: r.failure()?.errorText });
  });
  page.on("response", (r) => {
    if (r.status() >= 400)
      diagnostic.network.push({ url: r.url(), status: r.status() });
  });
  report.diagnostics.push(diagnostic);
  return { context, page, diagnostic };
}
async function boot(page, url = BASE) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.documentElement.dataset.enhanced === "true",
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
}
async function open(page, id) {
  await page.locator(`#projects [data-project-link="${id}"]`).first().click();
  await page.locator("#case-study").waitFor({ state: "visible" });
  assert.equal(
    await page.locator("#project-title").textContent(),
    projects[id].title,
  );
}
async function close(page) {
  if (!(await page.locator("#case-study").isVisible())) return;
  await page
    .getByRole("button", { name: "Close case study", exact: true })
    .click();
  await page.locator("#case-study").waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => !new URL(location.href).searchParams.has("project"),
  );
}
async function diagnostics(test) {
  assert.deepEqual(test.diagnostic.errors, []);
  assert.deepEqual(test.diagnostic.network, []);
}
(async () => {
  await fs.mkdir(OUT, { recursive: true });
  const before = await manifest();
  const data = await import(
    pathToFileURL(path.join(ROOT, "src/data/projects.ts")).href
  );
  projects = data.projects;
  sampleForecast = data.sampleForecast;
  fixture = JSON.parse(
    await fs.readFile(
      path.join(ROOT, "tests/fixtures/portfolio-baseline.json"),
      "utf8",
    ),
  );
  browser = await chromium.launch({
    executablePath:
      process.env.PORTFOLIO_QA_CHROME ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  report.browser = browser.version();
  const html = await (await fetch(BASE)).text();
  const { parse } = await import("parse5");
  const nodes = [];
  (function walk(n) {
    if (n.tagName) nodes.push(n);
    for (const child of n.childNodes || []) walk(child);
  })(parse(html));
  const attr = (n, key) => n.attrs?.find((a) => a.name === key)?.value;
  const entry = new URL(
    attr(
      nodes.find((n) => n.tagName === "script" && attr(n, "type") === "module"),
      "src",
    ),
    BASE,
  ).href;
  await check(
    "Static production HTML, correct base, all six project sources and bitmap fallback",
    async () => {
      assert.ok(entry.startsWith(BASE + "bundles/"));
      assert.ok(!html.includes("<!--app-html-->"));
      assert.equal(
        attr(
          nodes.find((n) => attr(n, "rel") === "canonical"),
          "href",
        ),
        "https://gautax.github.io/yahya-portfolio/",
      );
      for (const p of Object.values(projects)) {
        assert.ok(html.includes(p.title.replace(/&/g, "&amp;")));
        for (const [, url] of p.links)
          assert.ok(html.includes(url.replace(/&/g, "&amp;")));
      }
      assert.ok(
        html.includes("studio-core-desktop.png") &&
          html.includes("studio-core-mobile.png"),
      );
    },
  );
  await check(
    "Every original asset/CV serves over HTTP with unchanged SHA256",
    async () => {
      for (const [file, expected] of Object.entries(fixture.assets)) {
        const r = await fetch(new URL(file, BASE));
        assert.equal(r.status, 200, file);
        const bytes = Buffer.from(await r.arrayBuffer());
        assert.equal(hash(bytes), expected, file);
        if (file.endsWith(".pdf")) {
          assert.ok(r.headers.get("content-type").includes("application/pdf"));
          assert.equal(bytes.subarray(0, 4).toString(), "%PDF");
        }
      }
    },
  );
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const test = await newPage(width);
    const { page } = test;
    await boot(page);
    await check(
      `${width}: hydration, exact professional content, unique IDs and overflow`,
      async () => {
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
        );
        const ids = await page
          .locator("[id]")
          .evaluateAll((items) => items.map((n) => n.id));
        assert.equal(ids.length, new Set(ids).size);
        for (const [id, expected] of Object.entries(fixture.sections)) {
          const text = await page.locator("#" + id).evaluate((n) => {
            const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
            let t = "";
            while (w.nextNode()) t += " " + w.currentNode.textContent;
            return t;
          });
          assert.equal(clean(text), expected, id);
        }
      },
    );
    await check(
      `${width}: first keyboard target is a visible, unobscured skip link`,
      async () => {
        await page.keyboard.press("Tab");
        assert.equal(
          await page.evaluate(() => document.activeElement.className),
          "skip-link",
        );
        assert.equal(
          await page
            .locator(".skip-link")
            .evaluate((n) => getComputedStyle(n).opacity),
          "1",
        );
        assert.ok((await page.locator(".skip-link").boundingBox()).y >= 0);
      },
    );
    await page.locator(".scene-ready canvas").waitFor();
    await check(
      `${width}: actual WebGL pixels, correct framing, motion, pause and rotation`,
      async () => {
        const canvas = page.locator(".scene-ready canvas");
        const a = await canvas.screenshot(canvasCapture);
        await page.waitForTimeout(240);
        assert.notEqual(hash(a), hash(await canvas.screenshot(canvasCapture)));
        await page
          .getByRole("button", {
            name: "Pause architecture animation",
            exact: true,
          })
          .click();
        await page.waitForTimeout(100);
        const b = await canvas.screenshot(canvasCapture);
        await page.waitForTimeout(150);
        assert.equal(hash(b), hash(await canvas.screenshot(canvasCapture)));
        const p = inspect(b);
        assert.ok(p.coverage > 0.02 && p.coverage < 0.6);
        assert.ok(
          p.minX > 4 && p.maxX < p.width - 4,
          "Horizontal subject clipping",
        );
        assert.ok(
          p.minY > 50 && p.maxY < p.height - 35,
          "Vertical subject clipping",
        );
        await canvas.focus();
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(70);
        assert.notEqual(hash(b), hash(await canvas.screenshot(canvasCapture)));
        const c = await canvas.screenshot(canvasCapture);
        const box = await canvas.boundingBox();
        const x = box.x + box.width * (width < 900 ? 0.5 : 0.75),
          y = box.y + box.height * (width < 900 ? 0.68 : 0.5);
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 40, y + 5, { steps: 6 });
        await page.mouse.up();
        await page.waitForTimeout(70);
        assert.notEqual(hash(c), hash(await canvas.screenshot(canvasCapture)));
        return p;
      },
    );
    await check(
      `${width}: hero studies change by click, stay locked on hover and bind real projects`,
      async () => {
        for (const [name, id] of [
          ["Predict", "weather"],
          ["Retrieve", "symptom"],
          ["Automate", "outreach"],
        ]) {
          const b = page.getByRole("button", { name, exact: true });
          await b.click();
          await page
            .getByRole("button", {
              name: name === "Predict" ? "Retrieve" : "Predict",
              exact: true,
            })
            .hover();
          assert.equal(await b.getAttribute("aria-pressed"), "true");
          assert.equal(
            await page.locator(".study-controls [aria-pressed=true]").count(),
            1,
          );
          assert.ok(
            (
              await page.locator(".hero-mechanism a").getAttribute("href")
            ).includes("project=" + id),
          );
        }
      },
    );
    await page.mouse.move(1, 1);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await shot(page, `home-${width}`);
    for (const section of [
      "case-outreach",
      "case-weather",
      "expertise",
      "about",
      "contact",
    ]) {
      await page.locator("#" + section).scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await shot(page, `${section}-${width}`, "#" + section);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await shot(page, `full-${width}`);
    await check(`${width}: all project filters remain usable`, async () => {
      for (const [label, filter] of [
        ["Automation", "automation"],
        ["ML", "ml"],
        ["GenAI", "genai"],
        ["Cloud", "cloud"],
        ["All work", "all"],
      ]) {
        await page.getByRole("button", { name: label, exact: true }).click();
        for (const [id, p] of Object.entries(projects))
          assert.equal(
            await page
              .locator(`#projects [data-project-link="${id}"]`)
              .first()
              .isVisible(),
            filter === "all" || p.categories.includes(filter),
            id,
          );
      }
    });
    for (const [id, p] of Object.entries(projects)) {
      await check(
        `${width}: ${id} case, exact links, every technology and click-locked explanation`,
        async () => {
          await open(page, id);
          assert.equal(new URL(page.url()).searchParams.get("project"), id);
          assert.equal(
            clean(await page.locator(".case-description").textContent()),
            p.description,
          );
          const links = await page
            .locator("#case-study .source-links a")
            .evaluateAll((items) => items.map((n) => n.href));
          for (const [, url] of p.links) assert.ok(links.includes(url));
          for (let i = 0; i < p.stack.length; i++) {
            const [name, text] = p.stack[i];
            const b = page
              .locator(".stack-tools")
              .getByRole("button", { name, exact: true });
            await b.click();
            assert.equal(
              await page.locator(".stack-tools [aria-pressed=true]").count(),
              1,
            );
            assert.equal(
              clean(await page.locator("#stack-detail p").textContent()),
              text,
            );
            assert.deepEqual(
              await page
                .locator("#case-study .flow-station.active")
                .evaluateAll((items) =>
                  items.map((n) => Number(n.dataset.flowStage)),
                ),
              p.stages[i],
            );
            if (i > 0) {
              await page.locator(".stack-tools button").first().hover();
              assert.equal(await b.getAttribute("aria-pressed"), "true");
            }
          }
          if ([390, 1440].includes(width)) {
            await page
              .locator("#case-study")
              .evaluate((n) => (n.scrollTop = 0));
            await shot(page, `study-${id}-${width}`, "#case-study");
          }
          if (p.preview.kind === "forecast") {
            const range = page.locator("#forecast-case-preview");
            await range.focus();
            await page.keyboard.press("End");
            assert.equal(await range.inputValue(), "24");
            assert.ok(
              (
                await page.locator("#case-preview output").textContent()
              ).includes(sampleForecast[23].toFixed(1)),
            );
          }
          if (["image", "forecast"].includes(p.preview.kind)) {
            await page
              .getByRole("button", {
                name: "Expand project preview",
                exact: true,
              })
              .click();
            await page.locator("#preview-dialog").waitFor({ state: "visible" });
            await page.keyboard.press("Tab");
            assert.equal(
              await page.evaluate(
                () => document.activeElement.closest("dialog")?.id,
              ),
              "preview-dialog",
            );
            await page.keyboard.press("Escape");
            await page.locator("#preview-dialog").waitFor({ state: "hidden" });
            assert.ok(await page.locator("#case-study").isVisible());
          }
        },
      );
      await close(page);
    }
    await check(
      `${width}: per-project memory, next-project focus and modal Escape`,
      async () => {
        await open(page, "outreach");
        assert.equal(
          await page.locator(".stack-tools [aria-pressed=true]").textContent(),
          projects.outreach.stack.at(-1)[0],
        );
        await page.locator(".next-case").click();
        assert.equal(
          await page.locator("#project-title").textContent(),
          projects.weather.title,
        );
        assert.equal(
          await page.evaluate(() => document.activeElement.id),
          "project-title",
        );
        await page.keyboard.press("Escape");
        await page.locator("#case-study").waitFor({ state: "hidden" });
        assert.equal(
          await page.evaluate(() => document.activeElement.dataset.projectLink),
          "outreach",
        );
      },
    );
    if (width <= 850)
      await check(
        `${width}: mobile menu keyboard loop, Escape restoration and link dismissal`,
        async () => {
          await page.locator(".mobile-menu summary").click();
          await page.waitForFunction(
            () => document.activeElement.textContent.trim() === "Selected work",
          );
          assert.equal(
            await page.evaluate(() =>
              document.activeElement.textContent.trim(),
            ),
            "Selected work",
          );
          for (let i = 0; i < 8; i++) {
            await page.keyboard.press("Tab");
            assert.ok(
              await page.evaluate(
                () => !!document.activeElement.closest(".mobile-menu"),
              ),
            );
          }
          await page.keyboard.press("Escape");
          assert.equal(
            await page.locator(".mobile-menu").getAttribute("open"),
            null,
          );
          assert.equal(
            await page.evaluate(() => document.activeElement.tagName),
            "SUMMARY",
          );
          await page.locator(".mobile-menu summary").click();
          await page.locator('.mobile-menu nav a[href="#about"]').click();
          assert.equal(
            await page.locator(".mobile-menu").getAttribute("open"),
            null,
          );
        },
      );
    await check(
      `${width}: theme persistence and all professional contact destinations`,
      async () => {
        if (await page.locator(".mobile-menu[open]").count())
          await page.keyboard.press("Escape");
        await page
          .getByRole("button", { name: "Switch to dark mode", exact: true })
          .click();
        if ([390, 1440].includes(width)) await shot(page, `dark-full-${width}`);
        await page.reload({ waitUntil: "networkidle" });
        await page
          .getByRole("button", { name: "Switch to light mode", exact: true })
          .waitFor();
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          "dark",
        );
        for (const url of [
          "https://github.com/gautax",
          "https://www.linkedin.com/in/yahya-menkari",
          "https://medium.com/@yahya.menkari",
          "https://www.upwork.com/freelancers/~019dca64c63e7993a5?mp_source=share",
          "mailto:yahya.menkari.ai@gmail.com",
        ])
          assert.ok(
            await page
              .locator("a")
              .evaluateAll(
                (items, url) => items.some((n) => n.href === url),
                url,
              ),
          );
      },
    );
    await check(
      `${width}: no console/hydration, exception or unexpected request errors`,
      () => diagnostics(test),
    );
    await test.context.close();
  }
  for (const width of [390, 1440]) {
    const test = await newPage(width, { reducedMotion: "reduce" });
    const { page } = test;
    await boot(page, BASE + "?project=weather#projects");
    await check(
      `${width}: deep links, reload, browser Back/Forward and query validation`,
      async () => {
        assert.equal(
          await page.locator("#project-title").textContent(),
          projects.weather.title,
        );
        await page.reload({ waitUntil: "networkidle" });
        await page.locator("#case-study").waitFor({ state: "visible" });
        await close(page);
        await open(page, "symptom");
        for (let attempt = 0; attempt < 5; attempt++) {
          await page.goBack();
          await page.locator("#case-study").waitFor({ state: "hidden" });
          await page.goForward();
          await page.locator("#case-study").waitFor({ state: "visible" });
          assert.equal(
            new URL(page.url()).searchParams.get("project"),
            "symptom",
          );
        }
        assert.equal(
          await page.locator("#project-title").textContent(),
          projects.symptom.title,
        );
        await page.goto(BASE + "?project=__proto__", {
          waitUntil: "networkidle",
        });
        assert.equal(await page.locator("#case-study").isVisible(), false);
      },
    );
    await check(
      `${width}: reduced motion is static without disabling meaningful selection`,
      async () => {
        await page.locator(".scene-ready canvas").waitFor();
        await page.waitForTimeout(300);
        const canvas = page.locator(".scene-ready canvas");
        const a = await canvas.screenshot(canvasCapture);
        await page.waitForTimeout(200);
        assert.equal(hash(a), hash(await canvas.screenshot(canvasCapture)));
        await page
          .getByRole("button", { name: "Predict", exact: true })
          .click();
        assert.equal(
          await page
            .getByRole("button", { name: "Predict", exact: true })
            .getAttribute("aria-pressed"),
          "true",
        );
        await shot(page, `reduced-${width}`);
      },
    );
    await check(`${width}: reduced-motion diagnostics`, () =>
      diagnostics(test),
    );
    await test.context.close();
    for (const type of ["no-js", "blocked-entry", "no-webgl"]) {
      const test = await newPage(
        width,
        type === "no-js" ? { javaScriptEnabled: false } : {},
        type === "blocked-entry" ? entry : undefined,
      );
      if (type === "blocked-entry")
        await test.page.route(entry, (route) => route.abort("blockedbyclient"));
      if (type === "no-webgl")
        await test.page.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            if (["webgl", "webgl2", "experimental-webgl"].includes(type))
              return null;
            return original.call(this, type, ...args);
          };
        });
      await test.page.goto(BASE, { waitUntil: "networkidle" });
      await test.page.waitForTimeout(1000);
      await check(
        `${width}: ${type} preserves a real poster, content and source access`,
        async () => {
          const poster = test.page.locator(".scene-poster img").first();
          assert.ok(await poster.isVisible());
          assert.ok(
            await poster.evaluate((n) => n.complete && n.naturalWidth > 0),
          );
          assert.ok(
            inspect(
              await test.page.locator(".scene-poster").first().screenshot(),
            ).coverage > 0.02,
          );
          if (type !== "no-webgl") {
            assert.equal(
              await test.page
                .locator(".studio-header")
                .evaluate((node) => getComputedStyle(node).position),
              "absolute",
              "Static navigation must scroll away instead of losing contrast over light chapters",
            );
            assert.equal(
              await test.page.evaluate(
                () => document.documentElement.dataset.enhanced,
              ),
              undefined,
            );
            await test.page.locator(".case-fallback summary").first().click();
            assert.equal(
              await test.page.locator(".case-fallback[open]").count(),
              1,
            );
          }
          for (const [, url] of projects.weather.links)
            assert.ok(
              await test.page
                .locator("a")
                .evaluateAll(
                  (items, url) => items.some((n) => n.href === url),
                  url,
                ),
            );
          await shot(test.page, `${type}-${width}`);
        },
      );
      await check(`${width}: ${type} diagnostics`, () => diagnostics(test));
      await test.context.close();
    }
  }
  for (const type of ["touch", "save-data", "invalid-lighting"]) {
    const test = await newPage(
      390,
      type === "touch" ? { isMobile: true, hasTouch: true } : {},
    );
    const requested = [];
    test.page.on("request", (request) => requested.push(request.url()));
    if (type === "save-data")
      await test.page.addInitScript(() => {
        Object.defineProperty(navigator.connection, "saveData", {
          get: () => true,
        });
      });
    if (type === "invalid-lighting")
      await test.page.route("**/studio-environment.bin.gz", (route) =>
        route.fulfill({
          status: 200,
          contentType: "application/octet-stream",
          body: "invalid lighting data",
        }),
      );
    await boot(test.page);
    await check(
      `390: ${type} progressive enhancement and poster integrity`,
      async () => {
        assert.ok(
          await test.page
            .locator(".scene-loading .scene-poster img")
            .isVisible(),
        );
        if (type === "invalid-lighting") {
          assert.equal(await test.page.locator(".scene-ready").count(), 0);
          await open(test.page, "symptom");
          await close(test.page);
        } else {
          assert.equal(
            requested.some((url) =>
              /IntelligenceScene|studio-environment/.test(url),
            ),
            false,
          );
          await test.page
            .getByRole("button", {
              name: "Start interactive architecture study",
              exact: true,
            })
            .click();
          await test.page.locator(".scene-ready canvas").waitFor();
          assert.ok(
            inspect(
              await test.page
                .locator(".scene-ready canvas")
                .screenshot(canvasCapture),
            ).coverage > 0.02,
          );
          await test.page
            .getByRole("button", { name: "Predict", exact: true })
            .click();
          await test.page
            .getByRole("button", {
              name: "Pause architecture animation",
              exact: true,
            })
            .click();
        }
        await shot(test.page, `${type}-390`);
      },
    );
    await check(`390: ${type} diagnostics`, () => diagnostics(test));
    await test.context.close();
  }
  await check(
    "Frozen application source/configuration/assets unchanged",
    async () => assert.deepEqual(await manifest(), before),
  );
})()
  .catch((error) => {
    report.fatal = error.stack;
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (browser) await browser.close();
    report.finished = new Date().toISOString();
    report.passed = report.checks.filter((t) => t.status === "PASS").length;
    report.failed = report.checks.filter((t) => t.status === "FAIL").length;
    await fs.mkdir(OUT, { recursive: true });
    await fs.writeFile(
      path.join(OUT, "results.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      JSON.stringify({
        out: OUT,
        passed: report.passed,
        failed: report.failed,
        screenshots: report.screenshots.length,
        fatal: report.fatal,
      }),
    );
    if (report.failed || report.fatal) process.exitCode = 1;
  });
