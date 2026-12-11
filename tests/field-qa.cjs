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
    "tests/field-qa.cjs",
    "tests/deployment.test.ts",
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
          html.includes("outreach-workflow.webp"),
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
    await check(
      `${width}: project reel, X-ray state, source-bound architectures and no hover replacement`,
      async () => {
        assert.equal(await page.locator(".reel-project").count(), 6);
        assert.ok(
          await page
            .locator(".project-reel")
            .evaluate((n) => n.scrollWidth > n.clientWidth),
        );
        const toggle = page.locator(".perspective-toggle").first();
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        assert.equal(await page.locator(".project-poster.is-xray").count(), 12);
        for (const [id, p] of Object.entries(projects)) {
          const system = page.locator(`.gallery-${id} .poster-system`);
          for (const stage of p.flow)
            assert.ok((await system.textContent()).includes(stage));
        }
        await page.locator(".reel-project").first().hover();
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        await page.waitForTimeout(800);
        await shot(page, `xray-${width}`);
        await toggle.click();
        assert.equal(await page.locator(".project-poster.is-xray").count(), 0);
        if (width > 600) {
          await page
            .getByRole("button", { name: "Next projects", exact: true })
            .click();
          await page.waitForFunction(
            () => document.querySelector(".project-reel").scrollLeft > 80,
          );
          await page
            .getByRole("button", { name: "Previous projects", exact: true })
            .click();
        }
        await page.locator(".project-reel").evaluate((n) => {
          n.scrollLeft = 0;
        });
        const box = await page.locator(".reel-project").first().boundingBox();
        await page.mouse.move(
          box.x + box.width * 0.7,
          box.y + box.height * 0.4,
        );
        await page.mouse.down();
        await page.mouse.move(
          box.x + box.width * 0.7 - 85,
          box.y + box.height * 0.4,
          { steps: 10 },
        );
        await page.mouse.up();
        assert.equal(
          await page.locator("#case-study").isVisible(),
          false,
          "Reel dragging must not open a case",
        );
        await page.locator(".project-reel").evaluate((n) => {
          n.scrollLeft = 0;
        });
        await page
          .locator('.reel-project[data-project-link="outreach"]')
          .focus();
        await page.keyboard.press("Enter");
        await page.locator("#case-study[open]").waitFor();
        assert.equal(
          await page.locator("#project-title").textContent(),
          projects.outreach.title,
        );
        await close(page);
      },
    );
    if ([390, 1440].includes(width))
      await check(
        `${width}: physical workbench moves, pauses, resets, drags, supports keyboard and opens real cases`,
        async () => {
          await page.getByRole("button", { name: "Play", exact: true }).click();
          await page.locator("#workbench[open]").waitFor();
          const cards = page.locator("[data-physics-project]");
          assert.equal(await cards.count(), 6);
          const initial = await cards.first().getAttribute("style");
          await page.waitForTimeout(300);
          assert.notEqual(await cards.first().getAttribute("style"), initial);
          await page
            .getByRole("button", { name: "Pause physics", exact: true })
            .click();
          await page.waitForTimeout(100);
          const paused = await cards.first().getAttribute("style");
          await page.waitForTimeout(180);
          assert.equal(await cards.first().getAttribute("style"), paused);
          await page
            .getByRole("button", { name: "Reset arrangement", exact: true })
            .click();
          await page.waitForTimeout(100);
          await shot(page, `workbench-${width}`);
          await cards.first().focus();
          const original = await cards.first().getAttribute("style");
          await page.keyboard.press("ArrowDown");
          await page.waitForTimeout(100);
          assert.notEqual(await cards.first().getAttribute("style"), original);
          const box = await cards.first().boundingBox();
          const beforeDrag = await cards.first().getAttribute("style");
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
          await page.mouse.down();
          await page.mouse.move(
            box.x + box.width / 2 + 55,
            box.y + box.height / 2 + 15,
            { steps: 14 },
          );
          await page.mouse.up();
          await page.waitForTimeout(100);
          assert.notEqual(
            await cards.first().getAttribute("style"),
            beforeDrag,
          );
          await page.keyboard.press("Escape");
          await page.locator("#workbench").waitFor({ state: "detached" });
          assert.equal(
            await page.evaluate(() => document.activeElement.className),
            "play-launch",
          );
          await page.getByRole("button", { name: "Play", exact: true }).click();
          await page.locator("#workbench[open]").waitFor();
          await page
            .getByRole("button", { name: "Pause physics", exact: true })
            .click();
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
          assert.equal(await page.locator("#workbench").count(), 0);
          await close(page);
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
        const poster = page.locator(".reel-project .project-poster").first();
        const a = await poster.screenshot();
        await page.waitForTimeout(200);
        assert.equal(hash(a), hash(await poster.screenshot()));
        await page.locator(".perspective-toggle").first().click();
        assert.equal(await page.locator(".project-poster.is-xray").count(), 12);
        await page.getByRole("button", { name: "Play", exact: true }).click();
        await page.locator("#workbench[open]").waitFor();
        assert.ok(
          await page
            .getByRole("button", { name: "Resume physics", exact: true })
            .isVisible(),
        );
        const card = page.locator("[data-physics-project]").first();
        await page.waitForTimeout(100);
        const transform = await card.getAttribute("style");
        await page.waitForTimeout(250);
        assert.equal(await card.getAttribute("style"), transform);
        await page
          .getByRole("button", { name: "Resume physics", exact: true })
          .click();
        await page.waitForTimeout(160);
        assert.notEqual(
          await card.getAttribute("style"),
          transform,
          "Explicit resume must opt into movement even when reduced motion defaults to paused",
        );
        await page
          .getByRole("button", { name: "Pause physics", exact: true })
          .click();
        await page
          .getByRole("button", { name: "Close workbench", exact: true })
          .click();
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
          assert.equal(await test.page.locator(".project-poster").count(), 12);
          const artwork = test.page
            .locator(".reel-project .art-workflow-image")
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
    "Touch workbench uses the same complete project navigation",
    async () => {
      const test = await newPage(390, { isMobile: true, hasTouch: true });
      await boot(test.page);
      await test.page.getByRole("button", { name: "Play", exact: true }).tap();
      await test.page.locator("#workbench[open]").waitFor();
      await test.page
        .getByRole("button", { name: "Close workbench", exact: true })
        .tap();
      await test.page.locator("#workbench").waitFor({ state: "detached" });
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
