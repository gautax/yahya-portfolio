const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright-core");
const BASE =
  process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:4173/yahya-portfolio/";
const OUT = path.resolve("qa/artifacts/inline-refinement");
const AXE =
  "C:/Users/pc/.codex/tools/frontend-engineering/lighthouse-runner/node_modules/axe-core/axe.js";

(async () => {
  await fs.mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const results = [];
  try {
    for (const width of [320, 390, 600, 639, 640, 768, 1024, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.waitForFunction(
        () =>
          document.querySelector("#workbench").dataset.physicsReady === "true",
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      const bounds = await page.locator("#workbench").evaluate((n) => {
        const b = n.getBoundingClientRect();
        return [...n.querySelectorAll(".workbench-card")].map((c) => {
          const r = c.getBoundingClientRect();
          return {
            x: r.x - b.x,
            y: r.y - b.y,
            right: r.right - b.x,
            bottom: r.bottom - b.y,
            width: b.width,
            height: b.height,
          };
        });
      });
      for (const b of bounds)
        assert.ok(
          b.x >= -1 &&
            b.y >= -1 &&
            b.right <= b.width + 1 &&
            b.bottom <= b.height + 1,
        );
      for (let i = 0; i < bounds.length; i++)
        for (let j = i + 1; j < bounds.length; j++) {
          const a = bounds[i],
            b = bounds[j];
          assert.ok(
            a.right <= b.x ||
              a.x >= b.right ||
              a.bottom <= b.y ||
              a.y >= b.bottom,
            `Card overlap at ${width}`,
          );
        }
      if ([390, 1440].includes(width)) {
        await page.addScriptTag({ path: AXE });
        for (const theme of ["light", "dark"]) {
          if (theme === "dark")
            await page
              .getByRole("button", { name: "Switch to dark mode", exact: true })
              .click();
          const scan = await page.evaluate(() => axe.run());
          results.push({
            width,
            theme,
            surface: "page",
            violations: scan.violations,
          });
          assert.deepEqual(
            scan.violations.map((v) => v.id),
            [],
            `${width} ${theme}`,
          );
          await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
          await page.screenshot({
            path: path.join(OUT, `${theme}-home-${width}.png`),
            animations: "disabled",
          });
        }
        await page.locator('#workbench [data-project-link="weather"]').click();
        await page.locator("#case-study[open]").waitFor();
        const scan = await page.evaluate(() => axe.run());
        results.push({
          width,
          theme: "dark",
          surface: "case",
          violations: scan.violations,
        });
        assert.deepEqual(
          scan.violations.map((v) => v.id),
          [],
        );
      }
      assert.deepEqual(errors, []);
      results.push({ width, layout: "PASS" });
      await page.close();
    }
    for (const chunk of ["matter", "DotGrid"]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route(new RegExp(`/bundles/${chunk}-.*\\.js`), (route) =>
        route.abort("blockedbyclient"),
      );
      await page.goto(BASE, { waitUntil: "networkidle" });
      await page.waitForFunction(
        () => document.documentElement.dataset.enhanced === "true",
      );
      assert.equal(await page.locator(".workbench-card").count(), 6);
      if (chunk === "matter") {
        assert.equal(
          await page.locator("#workbench").getAttribute("data-physics-ready"),
          null,
        );
        assert.ok(
          await page
            .getByRole("button", { name: "Reset arrangement", exact: true })
            .isDisabled(),
        );
      } else
        assert.equal(await page.locator(".ambient-grid canvas").count(), 0);
      await page.locator('#workbench [data-project-link="weather"]').click();
      await page.locator("#case-study[open]").waitFor();
      assert.deepEqual(errors, []);
      results.push({ optionalChunkFailure: chunk, fallback: "PASS" });
      await page.close();
    }
  } finally {
    await browser.close();
    await fs.writeFile(
      path.join(OUT, "accessibility-layout-fallback.json"),
      JSON.stringify(results, null, 2),
    );
  }
  console.log(
    JSON.stringify({ out: OUT, results: results.length, status: "PASS" }),
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
