import { expect, test } from "@playwright/test";

test.describe("M1 foundation", () => {
  test("pages render without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    for (const path of ["/", "/styleguide", "/journal", "/about", "/shoot/wedding", "/brands/sony"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
    await expect(page.getByRole("contentinfo")).toContainText("Demo prices");
    expect(errors).toEqual([]);
  });

  test("styleguide shows every primitive", async ({ page }) => {
    await page.goto("/styleguide");
    await expect(page.getByRole("button", { name: "Add to cart" }).first()).toBeVisible();
    await expect(page.getByText("Call for best price")).toBeVisible();
    await expect(page.getByText("Request price")).toBeVisible();
    await expect(page.getByText(/Price updated \d+ days? ago/).first()).toBeVisible();
    await expect(page.locator("article")).toHaveCount(4);
    await expect(page.getByRole("img", { name: /photo pending/i }).first()).toBeVisible();
    // INR formatting with Indian grouping
    await expect(page.getByText("₹2,14,990").first()).toBeVisible();
  });

  test("price flip rolls to the new total", async ({ page }) => {
    await page.goto("/styleguide");
    await page.getByRole("button", { name: "Add FE 85 F1.8" }).click();
    await expect(page.locator("[aria-live=polite]")).toHaveText("₹2,67,980");
  });

  test("aperture transition navigates and reopens", async ({ page }) => {
    await page.goto("/styleguide");
    await page.getByRole("link", { name: "Go to home through the iris" }).click();
    await expect(page).toHaveURL("/");
    // previous route stays mounted but hidden (cacheComponents <Activity>), so query by accessible role
    await expect(page.getByRole("heading", { level: 1, name: /Camera gear/ })).toBeVisible();
    // iris overlay hidden again once open
    await expect(page.locator("[data-iris]").locator("xpath=ancestor::div[1]")).toBeHidden();
  });

  test("HUD toggle persists across reloads", async ({ page }) => {
    await page.goto("/styleguide");
    const footer = page.getByRole("contentinfo");
    const hud = footer.getByRole("button", { name: /HUD/ });
    await expect(hud).toHaveAttribute("aria-pressed", "true");
    await hud.click();
    await expect(hud).toHaveAttribute("aria-pressed", "false");
    await page.reload();
    await expect(page.getByRole("contentinfo").getByRole("button", { name: /HUD/ })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});

test("mega menu opens from keyboard and closes on Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop nav only");
  await page.goto("/styleguide");
  const shop = page.getByRole("button", { name: "Shop" });
  await shop.focus();
  await page.keyboard.press("Enter");
  await expect(shop).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: /Lenses/ }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(shop).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu lists categories", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile nav only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("banner").getByRole("link", { name: /Drones & Gimbals/ })).toBeVisible();
});

test("unknown routes show the out-of-focus 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Out of focus." })).toBeVisible();
});

test("quote request from a product lands prefilled", async ({ page }) => {
  await page.goto("/contact?topic=quote&product=sony-a7-iv");
  await expect(page.getByRole("radio", { name: "Price quote" })).toBeChecked();
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue(/Sony A7 IV/);
});
