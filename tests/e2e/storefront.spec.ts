import { test, expect } from "@playwright/test";

test("discovery filters shops and supports an empty search", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Your favourite shops.",
  );
  await expect(page.getByRole("button", { name: /^Shop at/ })).toHaveCount(6);
  await page.getByRole("button", { name: "Stationery", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Shop at/ })).toHaveCount(1);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByRole("textbox", { name: "Search shops or essentials" })
    .fill("not-a-real-store");
  await expect(
    page.getByRole("heading", { name: "No sample shops match your search" }),
  ).toBeVisible();
});

test("custom shop request saves, survives reload, and can be deleted", async ({
  page,
}) => {
  const shopName = `Demo Corner ${Date.now()}`;
  await page.goto("/");
  await page.getByRole("button", { name: "Request any local shop" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Shop name", { exact: true }).fill(shopName);
  await dialog
    .getByLabel("Shop area / address")
    .fill("Demo street, Lajpat Nagar, Delhi");
  await dialog
    .getByRole("textbox", { name: "Item name, brand and size" })
    .fill("A4 notebook");
  await dialog.getByRole("button", { name: "Add custom item" }).click();
  await dialog.getByRole("button", { name: "Increase A4 notebook" }).click();
  await dialog.getByRole("button", { name: "Review my request" }).click();
  await expect(dialog.getByText("Known amount + unpriced items")).toBeVisible();
  await dialog.getByRole("button", { name: "Use sample details" }).click();
  await dialog.getByRole("checkbox").check();
  await dialog
    .getByRole("button", { name: "Submit request · no payment" })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Your request is saved" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "View my requests" }).click();
  await expect(page.getByRole("heading", { name: shopName })).toBeVisible();
  await expect(page.getByText("× 2", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "My requests" }).click();
  await expect(page.getByRole("heading", { name: shopName })).toBeVisible();
  await page.getByRole("button", { name: "Delete request & details" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Your first local request starts here.",
    }),
  ).toBeVisible();
});

test("sample products calculate quantities and do not expose a checkout", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Shop at Everyday Kirana" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Add Amul milk · 500 ml" }).click();
  await dialog
    .getByRole("button", { name: "Increase Amul milk · 500 ml" })
    .click();
  await dialog.getByRole("button", { name: "Review my request" }).click();
  await expect(dialog.getByText("₹119", { exact: true })).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: /pay now|checkout/i }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("mobile layout fits the viewport and navigation is usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "How it works" })
    .click();
  await expect(
    page.getByRole("heading", { name: "From your shop to your doorstep." }),
  ).toBeInViewport();
});

test("failed submission preserves the form and never shows success", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Shop at Everyday Kirana" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Add Amul milk · 500 ml" }).click();
  await dialog.getByRole("button", { name: "Review my request" }).click();
  await dialog.getByRole("button", { name: "Use sample details" }).click();
  await dialog.getByRole("checkbox").check();
  await page.route("**/api/requests", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "Test: storage unavailable" }),
    }),
  );
  await dialog
    .getByRole("button", { name: "Submit request · no payment" })
    .click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Test: storage unavailable",
  );
  await expect(dialog.getByLabel("Your name")).toHaveValue("Demo Customer");
  await expect(
    dialog.getByRole("heading", { name: "Your request is saved" }),
  ).toHaveCount(0);
});
