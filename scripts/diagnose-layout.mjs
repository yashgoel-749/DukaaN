import { chromium } from "@playwright/test";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:3000");
  const layout = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
    overflow: [...document.querySelectorAll("body *")]
      .map((element) => ({
        name: element.tagName,
        class: element.className,
        left: element.getBoundingClientRect().left,
        right: element.getBoundingClientRect().right,
      }))
      .filter((element) => element.right > innerWidth + 1 || element.left < -1),
  }));
  process.stdout.write(JSON.stringify(layout, null, 2) + "\n");
} finally {
  await browser.close();
}
