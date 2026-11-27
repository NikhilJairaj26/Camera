import { expect, test } from "@playwright/test";

test.skip(({ isMobile }) => isMobile, "admin is desktop-first");

async function login(page: import("@playwright/test").Page) {
  await page.goto("/admin");
  await page.getByLabel("Password").fill("demo");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

test("price edited in the CMS shows on the storefront", async ({ page }) => {
  await login(page);
  await page.goto("/admin/prices");
  const cell = page.getByRole("spinbutton", { name: "price for Sony A7 IV Body only" });
  await cell.fill("199990");
  await cell.press("Enter");
  await page.goto("/product/sony-a7-iv");
  await expect(page.getByText("₹1,99,990").first()).toBeVisible();
  await expect(page.getByText(/Price updated (just now|\d+ min ago)/).first()).toBeVisible();
});

test("home builder hides a section on the storefront", async ({ page }) => {
  await login(page);
  await page.goto("/admin/home");
  await page.getByRole("switch", { name: "Show Brands rail" }).click();
  await page.getByRole("button", { name: "Publish changes" }).click();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Authorised for the names/ })).toHaveCount(0);
});

test("staff role cannot edit prices", async ({ page }) => {
  await login(page);
  await page.getByLabel("View as").selectOption("staff");
  await page.goto("/admin/prices");
  await expect(page.getByRole("spinbutton", { name: "price for Sony A7 IV Body only" })).toBeDisabled();
});

test("checkout order appears in the admin inbox", async ({ page }) => {
  await page.goto("/product/sony-fe-85mm-f1-8");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Demo Buyer");
  await page.getByLabel("Mobile").fill("98765 43210");
  await page.getByLabel(/Email/).fill("buyer@example.com");
  await page.getByText("Pick up in Kochi").click();
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await page.getByRole("button", { name: /Pay .* \(demo\)/ }).click();
  await expect(page).toHaveURL(/confirmation/);
  await login(page);
  await page.goto("/admin/orders");
  await expect(page.getByRole("cell", { name: "Demo Buyer" })).toBeVisible();
});
