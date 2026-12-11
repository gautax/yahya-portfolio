import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";

const directory = "qa/artifacts/lab-studio/first-review";
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PORTFOLIO_QA_CHROME ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const results = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 1440 ? 900 : 844 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("http://127.0.0.1:5173/yahya-portfolio/", {
      waitUntil: "networkidle",
    });
    await page.locator(".scene-ready canvas").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    await page
      .getByRole("button", {
        name: "Pause architecture animation",
        exact: true,
      })
      .click();
    await page.waitForTimeout(150);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    if (process.argv.includes("--posters"))
      await page.locator(".intelligence-scene canvas").screenshot({
        path: `assets/studio-core-${width === 1440 ? "desktop" : "mobile"}.png`,
        style:
          ".studio-header,.hero-copy,.hero-bottom,.hero-location,.skip-link{visibility:hidden!important}",
      });
    await page.screenshot({ path: `${directory}/home-${width}.png` });
    for (const section of [
      "case-outreach",
      "case-weather",
      "expertise",
      "about",
      "contact",
    ]) {
      await page.locator(`#${section}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await page
        .locator(`#${section}`)
        .screenshot({ path: `${directory}/${section}-${width}.png` });
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: `${directory}/full-${width}.png`,
      fullPage: true,
      style: ".artifact-window { transform:none!important; }",
    });
    const measurements = await page.evaluate(() => ({
      width: innerWidth,
      overflow: document.documentElement.scrollWidth - innerWidth,
      images: [...document.images]
        .filter(
          (image) =>
            image.checkVisibility() && (!image.complete || !image.naturalWidth),
        )
        .map((image) => image.src),
      duplicates: [...document.querySelectorAll("[id]")]
        .map((element) => element.id)
        .filter((id, i, all) => all.indexOf(id) !== i),
    }));
    results.push({ ...measurements, errors });
    await page.locator('[data-project-link="symptom"]').first().click();
    await page.locator("#case-study").waitFor({ state: "visible" });
    await page
      .locator("#case-study")
      .screenshot({ path: `${directory}/case-${width}.png` });
    await page.locator("#case-study .case-stack").scrollIntoViewIfNeeded();
    await page
      .locator("#case-study .case-stack")
      .screenshot({ path: `${directory}/stack-${width}.png` });
    console.log(JSON.stringify(results.at(-1)));
    await page.close();
  }
} finally {
  await browser.close();
}
await writeFile(`${directory}/results.json`, JSON.stringify(results, null, 2));
if (
  results.some(
    (result) =>
      result.errors.length ||
      result.overflow > 1 ||
      result.duplicates.length ||
      result.images.length,
  )
)
  process.exitCode = 1;
