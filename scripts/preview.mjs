import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const browser = await chromium.launch();
await mkdir(new URL("../docs/previews/", import.meta.url), { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  await page.goto(process.env.PREVIEW_URL ?? "http://127.0.0.1:3000", {
    waitUntil: "networkidle",
  });
  // Full-page screenshots do not scroll lazy images into the viewport.
  await page.locator(".shop-image img").evaluateAll((images) => {
    for (const image of images)
      if (image instanceof HTMLImageElement) image.loading = "eager";
  });
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".shop-image img")].every(
      (image) =>
        image instanceof HTMLImageElement &&
        image.complete &&
        image.naturalWidth > 0,
    ),
  );
  await page.screenshot({
    path: fileURLToPath(
      new URL("../docs/previews/desktop.png", import.meta.url),
    ),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: fileURLToPath(
      new URL("../docs/previews/mobile.png", import.meta.url),
    ),
    fullPage: true,
  });
  process.stdout.write(
    JSON.stringify(
      {
        title: await page.title(),
        horizontalOverflow: await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        loadedImages: await page
          .locator(".shop-image img")
          .evaluateAll(
            (images) =>
              images.filter(
                (image) =>
                  image instanceof HTMLImageElement && image.naturalWidth > 0,
              ).length,
          ),
        browserErrors: errors,
      },
      null,
      2,
    ) + "\n",
  );
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
