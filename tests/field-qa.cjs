const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");
const ROOT = path.resolve(__dirname, "..");
const BASE =
  process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:4173/yahya-portfolio/";
const OUT = path.join(
  ROOT,
  "qa/artifacts/electric-index",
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
let browser, projects, sampleForecast, fixture, presentation;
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
    "tests/field-qa.cjs",
    "tests/deployment.test.ts",
    "tests/content.test.ts",
    "tests/fixtures/portfolio-baseline.json",
    "tests/fixtures/release-presentation.json",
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
  report.sourceBefore = before;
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
  presentation = JSON.parse(
    await fs.readFile(
      path.join(ROOT, "tests/fixtures/release-presentation.json"),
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
    "Static production HTML, correct base, all six projects and real project artwork",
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
        html.includes("project-poster") &&
          html.includes("outreach-system-architecture.png") &&
          html.includes("outreach-data-flow.png"),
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
          const heading = presentation.sectionHeadings[id];
          const approvedText = heading
            ? expected.replace(heading.before, heading.after)
            : expected;
          assert.equal(clean(text), approvedText, id);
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
    await check(
      `${width}: six inline project cards, no Play gate or X-ray, readable bounded layout`,
      async () => {
        const stage = page.locator("#workbench");
        await stage.scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () =>
            document.querySelector("#workbench").dataset.physicsReady ===
            "true",
        );
        assert.equal(await page.locator(".workbench-card").count(), 6);
        assert.equal(
          await page
            .locator(
              "dialog#workbench,.perspective-toggle,.project-reel,.play-launch",
            )
            .count(),
          0,
        );
        assert.equal(
          await page.getByRole("button", { name: "Play", exact: true }).count(),
          0,
        );
        await page
          .getByRole("button", { name: "Pause motion", exact: true })
          .click();
        await page
          .getByRole("button", { name: "Reset arrangement", exact: true })
          .click();
        await page.waitForTimeout(120);
        const positions = await stage.evaluate((host) => {
          const outer = host.getBoundingClientRect();
          return [...host.querySelectorAll(".workbench-card")].map((n) => {
            const b = n.getBoundingClientRect();
            return {
              left: b.left - outer.left,
              top: b.top - outer.top,
              right: b.right - outer.left,
              bottom: b.bottom - outer.top,
            };
          });
        });
        for (const b of positions)
          assert.ok(
            b.left >= 0 &&
              b.top >= 0 &&
              b.right <= (await stage.evaluate((n) => n.clientWidth)) + 1 &&
              b.bottom <= (await stage.evaluate((n) => n.clientHeight)) + 1,
            JSON.stringify(b),
          );
        for (let i = 0; i < positions.length; i++)
          for (let j = i + 1; j < positions.length; j++) {
            const a = positions[i],
              b = positions[j];
            assert.ok(
              a.right <= b.left ||
                a.left >= b.right ||
                a.bottom <= b.top ||
                a.top >= b.bottom,
              "Cards overlap at rest",
            );
          }
        await shot(page, `inline-cards-${width}`, "#workbench");
        await page.locator('#workbench [data-project-link="outreach"]').focus();
        await page.keyboard.press("Enter");
        await page.locator("#case-study[open]").waitFor();
        assert.equal(
          await page.locator("#project-title").textContent(),
          projects.outreach.title,
        );
        await page.waitForTimeout(80);
        assert.equal(
          await stage.getAttribute("data-physics-state"),
          "suspended",
        );
        await close(page);
        assert.ok(
          await page.evaluate(
            () => !!document.activeElement.closest("#workbench"),
          ),
        );
      },
    );
    if ([390, 1440].includes(width))
      await check(
        `${width}: inline physics, pause/reset, keyboard, mouse drag and case navigation`,
        async () => {
          const stage = page.locator("#workbench"),
            card = page.locator("[data-physics-project]").first();
          await stage.scrollIntoViewIfNeeded();
          await page
            .getByRole("button", { name: "Resume motion", exact: true })
            .click();
          const initial = await card.getAttribute("style");
          await page.waitForTimeout(140);
          assert.notEqual(await card.getAttribute("style"), initial);
          await page
            .getByRole("button", { name: "Pause motion", exact: true })
            .click();
          await page.waitForTimeout(80);
          const stopped = await card.getAttribute("style");
          await page.waitForTimeout(180);
          assert.equal(await card.getAttribute("style"), stopped);
          await page
            .getByRole("button", { name: "Reset arrangement", exact: true })
            .click();
          await card.focus();
          const beforeKey = await card.getAttribute("style");
          await page.keyboard.press("ArrowDown");
          await page.waitForTimeout(70);
          assert.notEqual(await card.getAttribute("style"), beforeKey);
          const box = await card.boundingBox(),
            beforeDrag = await card.getAttribute("style");
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.move(
            box.x + box.width / 2 + 45,
            box.y + box.height / 2 + 15,
            { steps: 14 },
          );
          await page.mouse.up();
          await page.waitForTimeout(80);
          assert.notEqual(await card.getAttribute("style"), beforeDrag);
          assert.equal(
            await page.locator("#case-study").isVisible(),
            false,
            "Dragging must not open a case",
          );
          await page
            .getByRole("button", { name: "Reset arrangement", exact: true })
            .click();
          await page
            .locator('#workbench [data-project-link="weather"]')
            .click();
          await page.locator("#case-study[open]").waitFor();
          assert.equal(
            await page.locator("#project-title").textContent(),
            projects.weather.title,
          );
          assert.equal(await page.locator("#workbench").count(), 1);
          await close(page);
          await page.locator("#contact").scrollIntoViewIfNeeded();
          await page.waitForTimeout(150);
          assert.equal(
            await stage.getAttribute("data-physics-state"),
            "suspended",
          );
          await stage.scrollIntoViewIfNeeded();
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
            () => document.activeElement.textContent.trim() === "Projects",
          );
          assert.equal(
            await page.evaluate(() =>
              document.activeElement.textContent.trim(),
            ),
            "Projects",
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
        if ([390, 1440].includes(width)) {
          await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
          await shot(page, `dark-full-${width}`);
        }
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
        const stage = page.locator("#workbench");
        await stage.scrollIntoViewIfNeeded();
        await page.waitForFunction(
          () =>
            document.querySelector("#workbench").dataset.physicsReady ===
            "true",
        );
        assert.ok(
          await page
            .getByRole("button", { name: "Resume motion", exact: true })
            .isVisible(),
        );
        assert.equal(await page.locator(".ambient-grid canvas").count(), 0);
        const card = page.locator("[data-physics-project]").first();
        const transform = await card.getAttribute("style");
        await page.waitForTimeout(250);
        assert.equal(await card.getAttribute("style"), transform);
        await page
          .getByRole("button", { name: "Resume motion", exact: true })
          .click();
        await page.waitForTimeout(140);
        assert.notEqual(await card.getAttribute("style"), transform);
        await page
          .getByRole("button", { name: "Pause motion", exact: true })
          .click();
        await card.focus();
        const beforeKey = await card.getAttribute("style");
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(80);
        assert.notEqual(await card.getAttribute("style"), beforeKey);
        await shot(page, `reduced-${width}`);
      },
    );
    await check(`${width}: reduced-motion diagnostics`, () =>
      diagnostics(test),
    );
    await test.context.close();
    for (const type of ["no-js", "blocked-entry"]) {
      const test = await newPage(
        width,
        type === "no-js" ? { javaScriptEnabled: false } : {},
        type === "blocked-entry" ? entry : undefined,
      );
      if (type === "blocked-entry")
        await test.page.route(entry, (route) => route.abort("blockedbyclient"));
      await test.page.goto(BASE, { waitUntil: "networkidle" });
      await test.page.waitForTimeout(1000);
      await check(
        `${width}: ${type} preserves a real poster, content and source access`,
        async () => {
          assert.equal(await test.page.locator(".project-poster").count(), 6);
          const artwork = test.page
            .locator("#workbench .art-architecture-image")
            .first();
          await artwork.scrollIntoViewIfNeeded();
          assert.ok(
            await artwork.evaluate((n) => n.complete && n.naturalWidth > 0),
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
  await check(
    "Real touch swipes scroll the page; grip drag and project links remain usable",
    async () => {
      const test = await newPage(390, {
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const { page } = test;
      await boot(page);
      await page.waitForFunction(
        () =>
          document.querySelector("#workbench").dataset.physicsReady === "true",
      );
      const session = await page.context().newCDPSession(page);
      await page.evaluate(() => scrollTo({ top: 280, behavior: "instant" }));
      const card = page.locator("[data-physics-project]").first();
      const b = await card.boundingBox();
      const beforeScroll = await page.evaluate(() => scrollY);
      const x = b.x + b.width / 2,
        y = b.y + 70;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      for (let i = 1; i <= 10; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x, y: y - i * 10 }],
        });
        await page.waitForTimeout(20);
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await page.waitForTimeout(250);
      assert.ok(
        (await page.evaluate(() => scrollY)) > beforeScroll + 40,
        "Swipe over artwork must scroll",
      );
      await page
        .getByRole("button", { name: "Reset arrangement", exact: true })
        .click();
      const grip = card.locator(".card-grip");
      await grip.scrollIntoViewIfNeeded();
      const g = await grip.boundingBox(),
        before = await card.getAttribute("style");
      const gx = g.x + g.width / 2,
        gy = g.y + g.height / 2;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: gx, y: gy }],
      });
      for (let i = 1; i <= 10; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: gx + i * 4, y: gy - i * 2 }],
        });
        await page.waitForTimeout(20);
      }
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await page.waitForTimeout(100);
      assert.notEqual(await card.getAttribute("style"), before);
      await page
        .getByRole("button", { name: "Reset arrangement", exact: true })
        .click();
      await page.locator('#workbench [data-project-link="weather"]').tap();
      await page.locator("#case-study[open]").waitFor();
      assert.equal(
        await page.locator("#project-title").textContent(),
        projects.weather.title,
      );
      await close(page);
      await shot(page, "touch-inline-390");
      await diagnostics(test);
      await test.context.close();
    },
  );
  for (const mode of ["no-webgl", "lost-context"])
    await check(
      `React Bits background: ${mode} retains an unobtrusive static fallback`,
      async () => {
        const test = await newPage(1440);
        const { page } = test;
        if (mode === "no-webgl")
          await page.addInitScript(() => {
            const get = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function (type, ...args) {
              return type === "webgl2" ? null : get.call(this, type, ...args);
            };
          });
        await boot(page);
        await page.mouse.move(700, 250);
        await page.waitForTimeout(250);
        if (mode === "lost-context") {
          await page.waitForFunction(
            () =>
              document.querySelector(".ambient-grid canvas")?.dataset.ready ===
              "true",
          );
          await page.evaluate(() =>
            document
              .querySelector(".ambient-grid canvas")
              .getContext("webgl2")
              .getExtension("WEBGL_lose_context")
              .loseContext(),
          );
          await page.waitForTimeout(100);
        }
        assert.equal(
          await page.locator(".ambient-grid canvas[data-ready]").count(),
          0,
        );
        assert.notEqual(
          await page
            .locator(".ambient-grid")
            .evaluate((n) => getComputedStyle(n, "::before").display),
          "none",
        );
        assert.equal(await page.locator(".workbench-card").count(), 6);
        await open(page, "weather");
        await close(page);
        await shot(page, mode + "-1440");
        await diagnostics(test);
        await test.context.close();
      },
    );
  await check(
    "React Bits draws real pixels, responds to the pointer, idles and respects pause",
    async () => {
      const test = await newPage(1440);
      const { page } = test;
      await page.addInitScript(() => {
        window.__gridQA = { draws: 0, nonzero: 0 };
        const draw = WebGL2RenderingContext.prototype.drawArraysInstanced;
        WebGL2RenderingContext.prototype.drawArraysInstanced = function (
          ...args
        ) {
          draw.apply(this, args);
          window.__gridQA.draws++;
          if (!window.__gridQA.nonzero) {
            const data = new Uint8Array(
              this.drawingBufferWidth * this.drawingBufferHeight * 4,
            );
            this.readPixels(
              0,
              0,
              this.drawingBufferWidth,
              this.drawingBufferHeight,
              this.RGBA,
              this.UNSIGNED_BYTE,
              data,
            );
            for (let i = 3; i < data.length; i += 4)
              if (data[i]) window.__gridQA.nonzero++;
          }
        };
      });
      await boot(page);
      await page.mouse.move(700, 250);
      await page.waitForFunction(
        () =>
          document.querySelector(".ambient-grid canvas")?.dataset.ready ===
          "true",
      );
      assert.ok(
        (await page.evaluate(() => window.__gridQA.nonzero)) > 100,
        "Canvas must contain visible dots",
      );
      await page.waitForTimeout(1800);
      const idle = await page.evaluate(() => window.__gridQA.draws);
      await page.waitForTimeout(250);
      assert.equal(
        await page.evaluate(() => window.__gridQA.draws),
        idle,
        "No continuous idle rendering",
      );
      await page.mouse.move(650, 250);
      await page.mouse.move(850, 320, { steps: 18 });
      await page.waitForTimeout(120);
      assert.ok((await page.evaluate(() => window.__gridQA.draws)) > idle + 3);
      await page
        .getByRole("button", { name: "Pause motion", exact: true })
        .click();
      await page.waitForTimeout(100);
      const paused = await page.evaluate(() => window.__gridQA.draws);
      await page.mouse.move(600, 280, { steps: 8 });
      await page.waitForTimeout(150);
      assert.equal(await page.evaluate(() => window.__gridQA.draws), paused);
      await page
        .getByRole("button", { name: "Switch to dark mode", exact: true })
        .click();
      await page.waitForTimeout(120);
      assert.ok(
        await page.locator(".ambient-grid canvas[data-ready]").isVisible(),
      );
      await shot(page, "background-dark-1440");
      await diagnostics(test);
      await test.context.close();
    },
  );
  await check(
    "Frozen application source/configuration/assets unchanged",
    async () => {
      report.sourceAfter = await manifest();
      assert.deepEqual(report.sourceAfter, before);
    },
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
