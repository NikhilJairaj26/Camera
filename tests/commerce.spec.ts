import { expect, test } from "@playwright/test";

test("shop filters sync to the URL and narrow results", async ({ page, isMobile }) => {
  await page.goto("/shop/lenses");
  if (isMobile) await page.getByRole("button", { name: /Filters/ }).click();
  await page.getByRole("checkbox", { name: "Canon RF" }).click();
  await expect(page).toHaveURL(/mount=canon-rf/);
  await expect(page.locator("main p[aria-live=polite]")).toHaveText("3 items");
  await page.reload();
  await expect(page.locator("main p[aria-live=polite]")).toHaveText("3 items");
});

test("compare tray collects products and links to compare", async ({ page }) => {
  await page.goto("/shop/cameras");
  const boxes = page.getByRole("checkbox", { name: "Compare" });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  const tray = page.getByRole("complementary", { name: "Compare tray" });
  await expect(tray).toContainText("Compare 2/3");
  await expect(tray.getByRole("link", { name: "Compare now" })).toHaveAttribute("href", /\/compare\?ids=/);
});

test("product page: add to cart updates the cart badge, JSON-LD present", async ({ page }) => {
  await page.goto("/product/sony-a7-iv");
  await expect(page.getByRole("heading", { level: 1, name: "Sony A7 IV" })).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(ld!)["@type"]).toBe("Product");
  await page.getByRole("radio", { name: /Kit with FE 28-70mm/ }).check({ force: true });
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cart, 1 items" })).toBeVisible();
});

test("zoom ring steps gallery frames from the keyboard", async ({ page }) => {
  await page.goto("/product/sony-a7-iv");
  const ring = page.getByRole("slider", { name: "Gallery zoom ring" });
  await ring.focus();
  await page.keyboard.press("ArrowRight");
  await expect(ring).toHaveAttribute("aria-valuenow", "2");
});
