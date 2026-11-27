import { expect, test } from "@playwright/test";

// Performance rule: Three.js must never ship on non-product routes.
for (const path of ["/", "/shop", "/compare?ids=sony-a7-iv,nikon-z6-iii", "/kit-builder", "/journal"]) {
  test(`no three.js on ${path}`, async ({ page }) => {
    const bodies: string[] = [];
    page.on("response", async (r) => {
      if (r.url().endsWith(".js")) bodies.push(await r.text().catch(() => ""));
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(bodies.some((b) => b.includes("WebGLRenderer"))).toBe(false);
  });
}

test("reduced motion: hero is a still poster, no Lenis, pages render", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const p of ["/", "/product/sony-a7-iv", "/shop/cameras"]) {
    await page.goto(p);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  }
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
  expect(
    await page.evaluate(() => document.querySelector("section")!.getBoundingClientRect().height),
  ).toBeLessThan(1200);
  expect(errors).toEqual([]);
  await ctx.close();
});
