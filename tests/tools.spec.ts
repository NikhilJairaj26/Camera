import { expect, test } from "@playwright/test";

test("compare shows grouped specs and highlights differences", async ({ page }) => {
  await page.goto("/compare?ids=sony-a7-iv,nikon-z6-iii");
  await expect(page.getByRole("table", { name: "Product comparison" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Resolution" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Highlight differences only" }).check();
  await expect(page.getByRole("rowheader", { name: "Weather sealed" })).toHaveCount(0);
});

test("kit builder filters lenses by mount and totals", async ({ page }) => {
  await page.goto("/kit-builder");
  await page.getByRole("button", { name: /Nikon Z6 III/ }).click();
  await expect(page.getByRole("button", { name: /Megadap ETZ21 Pro/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Canon RF/ })).toHaveCount(0);
});

test("mount finder lists native and adapted lenses", async ({ page }) => {
  await page.goto("/mount-finder");
  await page.getByRole("combobox").selectOption({ label: "Nikon Zf (Nikon Z)" });
  await expect(page.getByRole("heading", { name: "Nikon Z lenses" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /via Megadap/ })).toBeVisible();
});

test("search opens with Ctrl+K and navigates", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcut is desktop");
  await page.goto("/styleguide");
  await page.waitForLoadState("networkidle"); // shortcut listener attaches on hydration
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox", { name: /Search products/ });
  await input.fill("z6");
  await expect(page.getByRole("option").first()).toContainText("Nikon Z6 III");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/product\/nikon-z6-iii/);
});
