const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright-core");
const BASE =
  process.env.PORTFOLIO_QA_URL || "http://127.0.0.1:4173/yahya-portfolio/";
const OUT = path.resolve("qa/artifacts/lime-refinement");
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
    for (const width of [390, 1440]) {
      for (const mode of ["normal", "reduced", "unsupported"]) {
        const context = await browser.newContext({
          viewport: { width, height: width === 390 ? 844 : 900 },
          reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
        });
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => {
          if (["error", "warning"].includes(m.type())) errors.push(m.text());
        });
        await page.addInitScript((mode) => {
          window.__views = [];
          if (mode === "unsupported") {
            document.startViewTransition = undefined;
            return;
          }
          const native = document.startViewTransition.bind(document);
          document.startViewTransition = (...args) => {
            const view = native(...args);
            const record = {
              view,
              ready: false,
              finished: false,
              error: null,
              pseudos: [],
            };
            window.__views.push(record);
            view.ready.then(
              () => {
                record.ready = true;
                record.pseudos = document
                  .getAnimations()
                  .map((a) => a.effect?.pseudoElement)
                  .filter(Boolean);
              },
              (e) => {
                record.error = e.message;
              },
            );
            view.finished.then(
              () => {
                record.finished = true;
              },
              (e) => {
                record.error = e.message;
              },
            );
            return view;
          };
        }, mode);
        await page.goto(BASE, { waitUntil: "networkidle" });
        await page.waitForFunction(
          () => document.documentElement.dataset.enhanced === "true",
        );
        await page
          .locator('#workbench [data-project-link="weather"]')
          .scrollIntoViewIfNeeded();
        await page.locator('#workbench [data-project-link="weather"]').focus();
        await page.keyboard.press("Enter");
        await page.locator("#case-study[open]").waitFor();
        if (mode === "normal") {
          await page.waitForFunction(() => window.__views.at(-1)?.finished);
          const view = await page.evaluate(() => ({
            ready: window.__views[0].ready,
            error: window.__views[0].error,
            pseudos: window.__views[0].pseudos,
          }));
          assert.ok(view.ready && !view.error, JSON.stringify(view));
          assert.ok(
            view.pseudos.includes("::view-transition-group(project-focus)"),
          );
        } else
          assert.equal(await page.evaluate(() => window.__views.length), 0);
        await page
          .getByRole("button", { name: "Close case study", exact: true })
          .click();
        await page.locator("#case-study").waitFor({ state: "hidden" });
        await page.waitForFunction(
          () => !document.documentElement.dataset.projectTransition,
        );
        await page.waitForFunction(
          () => !new URL(location.href).searchParams.has("project"),
        );
        assert.ok(
          await page.evaluate(
            () => !!document.activeElement.closest("#workbench"),
          ),
        );
        assert.equal(
          await page.locator('[style*="view-transition-name"]').count(),
          0,
        );
        if (mode === "normal") {
          const record = await page.evaluate(() => window.__views[1]);
          assert.ok(record.ready && record.finished && !record.error);
          assert.ok(
            record.pseudos.includes("::view-transition-group(project-focus)"),
          );
          for (let i = 0; i < 3; i++) {
            await page
              .locator('#workbench [data-project-link="weather"]')
              .click();
            await page.locator("#case-study[open]").waitFor();
            await page.keyboard.press("Escape");
            await page.locator("#case-study").waitFor({ state: "hidden" });
            await page.waitForFunction(
              () => !document.documentElement.dataset.projectTransition,
            );
            await page.waitForFunction(
              () => !new URL(location.href).searchParams.has("project"),
            );
          }
          await page
            .locator('#workbench [data-project-link="weather"]')
            .click();
          await page.goBack();
          await page.locator("#case-study").waitFor({ state: "hidden" });
          await page.waitForTimeout(550);
          assert.equal(
            await page.locator("#case-study").isVisible(),
            false,
            "A canceled snapshot callback must not reopen the case",
          );
          await page.goForward();
          await page.locator("#case-study[open]").waitFor();
          await page
            .getByRole("button", { name: "Close case study", exact: true })
            .click();
          await page.locator("#case-study").waitFor({ state: "hidden" });
          await page.waitForFunction(
            () => !document.documentElement.dataset.projectTransition,
          );
          await page.addScriptTag({ path: AXE });
          for (const theme of ["light", "dark"]) {
            if (theme === "dark")
              await page
                .getByRole("button", {
                  name: "Switch to dark mode",
                  exact: true,
                })
                .click();
            await page
              .locator("#contact")
              .evaluate((n) =>
                n.scrollIntoView({ behavior: "instant", block: "start" }),
              );
            assert.equal(
              await page
                .locator("#contact")
                .evaluate((n) => getComputedStyle(n).backgroundColor),
              "rgb(222, 237, 180)",
            );
            await page.screenshot({
              path: path.join(OUT, `${theme}-contact-${width}.png`),
            });
            const scan = await page.evaluate(() => axe.run());
            assert.deepEqual(
              scan.violations.map((v) => v.id),
              [],
              JSON.stringify(
                scan.violations.map((v) => ({
                  id: v.id,
                  nodes: v.nodes.map((n) => n.target),
                })),
              ),
            );
            results.push({ width, theme, surface: "page", axeViolations: 0 });
          }
          await page
            .locator('#projects [data-project-link="weather"]')
            .first()
            .click();
          await page.locator("#case-study[open]").waitFor();
          await page.waitForFunction(
            () => !document.documentElement.dataset.projectTransition,
          );
          await page.locator(".stack-tools button").last().click();
          const scan = await page.evaluate(() => axe.run());
          assert.deepEqual(
            scan.violations.map((v) => v.id),
            [],
          );
          results.push({
            width,
            theme: "dark",
            surface: "case-active-tool",
            axeViolations: 0,
          });
          await page.keyboard.press("Escape");
          await page.locator("#case-study").waitFor({ state: "hidden" });
          await page.waitForFunction(
            () => !document.documentElement.dataset.projectTransition,
          );
          await page
            .getByRole("button", { name: "Switch to light mode", exact: true })
            .click();
          await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
          await page.screenshot({ path: path.join(OUT, `home-${width}.png`) });
        }
        assert.deepEqual(errors, []);
        results.push({
          width,
          mode,
          transitionFallbackAndFocus: "PASS",
          diagnostics: errors,
        });
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await fs.writeFile(
      path.join(OUT, "transition-color-accessibility.json"),
      JSON.stringify(results, null, 2),
    );
  }
  console.log(
    JSON.stringify({ out: OUT, results: results.length, status: "PASS" }),
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
