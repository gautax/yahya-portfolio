import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";

const directory = "qa/artifacts/lab-studio/concepts";
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PORTFOLIO_QA_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const report = [];
try {
  for (const concept of ["aperture", "research", "signal"]) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 1440 ? 900 : 844 },
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(
        `http://127.0.0.1:5173/yahya-portfolio/?concept=${concept}`,
        { waitUntil: "networkidle" },
      );
      await page.locator(".intelligence-scene.scene-ready canvas").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      await page
        .getByRole("button", { name: "Pause animation", exact: true })
        .click();
      await page.waitForTimeout(200);
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.screenshot({ path: `${directory}/${concept}-${width}.png` });
      await page.screenshot({
        path: `${directory}/${concept}-${width}-full.png`,
        fullPage: true,
      });
      const measurements = await page.evaluate(() => ({
        width: innerWidth,
        overflow: document.documentElement.scrollWidth - innerWidth,
        canvas: [...document.querySelectorAll("canvas")].map((canvas) => ({
          width: canvas.width,
          height: canvas.height,
        })),
        heading: document.querySelector("h1")?.textContent,
      }));
      report.push({ concept, ...measurements, errors });
      console.log(concept, width, "captured", JSON.stringify(measurements));
      await page.close();
    }
  }
} finally {
  await browser.close();
}
await writeFile(`${directory}/results.json`, JSON.stringify(report, null, 2));
if (report.some((item) => item.errors.length || item.overflow > 1))
  process.exitCode = 1;
