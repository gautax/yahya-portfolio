const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { chromium } = require("playwright-core");
const BASE =
  process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:4173/yahya-portfolio/";
const OUT = path.resolve(
  process.env.PORTFOLIO_RELEASE_QA_OUT || "qa/artifacts/release",
);
const AXE =
  process.env.PORTFOLIO_QA_AXE ||
  "C:/Users/pc/.codex/tools/frontend-engineering/lighthouse-runner/node_modules/axe-core/axe.js";

(async () => {
  await fs.mkdir(OUT, { recursive: true });
  const fixture = JSON.parse(
    await fs.readFile("tests/fixtures/release-presentation.json", "utf8"),
  );
  const results = [];
  const browser = await chromium.launch({
    executablePath:
      process.env.PORTFOLIO_QA_CHROME ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  try {
    for (const image of fixture.diagrams) {
      const r = await fetch(new URL(image.file, BASE));
      assert.equal(r.status, 200);
      assert.ok(r.headers.get("content-type").includes("image/png"));
      const bytes = Buffer.from(await r.arrayBuffer());
      assert.equal(
        crypto.createHash("sha256").update(bytes).digest("hex"),
        image.sha256,
      );
      results.push({ asset: image.file, status: "PASS" });
    }
    for (const width of [360, 390, 768, 1440]) {
      const context = await browser.newContext({
        viewport: { width, height: width < 600 ? 844 : 900 },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (["error", "warning"].includes(m.type())) errors.push(m.text());
      });
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
      });
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.waitForFunction(
        () => document.documentElement.dataset.enhanced === "true",
      );
      for (const [section, heading] of [
        ["projects", "Selected Projects."],
        ["expertise", "Skills & Expertise."],
        ["about", "Experience & Education."],
      ]) {
        const h = page.locator(`#${section} h2`).first();
        assert.equal(
          (await h.innerText()).replace(/\s+/g, " ").trim(),
          heading,
        );
        await page
          .locator(`#${section}`)
          .evaluate((n) =>
            n.scrollIntoView({ behavior: "instant", block: "start" }),
          );
        const headingBox = await h.boundingBox();
        const headerBox = await page.locator(".studio-header").boundingBox();
        assert.ok(
          headingBox.y >= headerBox.y + headerBox.height - 1,
          `${section} title is hidden by the sticky header`,
        );
      }
      for (const selector of [
        '#workbench [data-physics-project="outreach"]',
        ".gallery-outreach",
      ]) {
        const image = page.locator(`${selector} .art-architecture-image`);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((n) => n.decode());
        assert.equal(await image.evaluate((n) => n.naturalWidth), 787);
        assert.ok(
          (await image.getAttribute("src")).endsWith(
            "outreach-system-architecture.png",
          ),
        );
        assert.equal(
          await image.evaluate((n) => getComputedStyle(n).objectFit),
          "contain",
        );
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      await page.screenshot({ path: path.join(OUT, `home-${width}.png`) });
      await page
        .locator('.gallery-outreach [data-project-link="outreach"]')
        .first()
        .click();
      await page.locator("#case-study[open]").waitFor();
      const flow = page.locator("#case-preview img");
      await flow.scrollIntoViewIfNeeded();
      await flow.evaluate((n) => n.decode());
      assert.equal(await flow.evaluate((n) => n.naturalWidth), 829);
      assert.ok(
        (await flow.getAttribute("src")).endsWith("outreach-data-flow.png"),
      );
      assert.ok((await flow.getAttribute("alt")).includes("human-reviewed"));
      await page.screenshot({ path: path.join(OUT, `data-flow-${width}.png`) });
      await page
        .getByRole("button", { name: "Expand project preview", exact: true })
        .click();
      await page.locator("#preview-dialog[open]").waitFor();
      assert.ok(
        (
          await page.locator("#preview-dialog img").getAttribute("src")
        ).endsWith("outreach-data-flow.png"),
      );
      assert.ok(
        (await page.locator("#preview-source").getAttribute("href")).endsWith(
          "outreach-data-flow.png",
        ),
      );
      assert.equal(
        await page
          .locator(
            'img[src*="outreach-workflow"], img[src*="company-qualification"]',
          )
          .count(),
        0,
      );
      await page.keyboard.press("Escape");
      await page.locator("#preview-dialog").waitFor({ state: "hidden" });
      await page.addScriptTag({ path: AXE });
      const caseScan = await page.evaluate(() => axe.run());
      assert.deepEqual(
        caseScan.violations.map((v) => v.id),
        [],
      );
      await page.keyboard.press("Escape");
      await page.locator("#case-study").waitFor({ state: "hidden" });
      for (const theme of ["light", "dark"]) {
        if (theme === "dark")
          await page
            .getByRole("button", { name: "Switch to dark mode", exact: true })
            .click();
        for (const section of ["expertise", "about"]) {
          await page
            .locator(`#${section}`)
            .evaluate((n) =>
              n.scrollIntoView({ behavior: "instant", block: "start" }),
            );
          await page.screenshot({
            path: path.join(OUT, `${theme}-${section}-${width}.png`),
          });
        }
        const scan = await page.evaluate(() => axe.run());
        assert.deepEqual(
          scan.violations.map((v) => v.id),
          [],
        );
        results.push({ width, theme, accessibleDiagramsAndHeadings: "PASS" });
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      assert.deepEqual(errors, []);
      results.push({ width, expandedDataFlowAndDiagnostics: "PASS" });
      await context.close();
    }
  } finally {
    await browser.close();
    await fs.writeFile(
      path.join(OUT, "results.json"),
      JSON.stringify(results, null, 2),
    );
  }
  console.log(
    JSON.stringify({ out: OUT, groups: results.length, status: "PASS" }),
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
