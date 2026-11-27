import { test } from "@playwright/test";

// Full-page captures for design review: screenshots/<milestone>/<page>-<project>.png (gitignored)
const PAGES: Record<string, string> = JSON.parse(
  process.env.PAGES ?? '{"home":"/","styleguide":"/styleguide"}',
);
const M = process.env.M ?? "m1";

for (const [name, path] of Object.entries(PAGES)) {
  test(`screenshot ${name}`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // settle FocusPull etc. for a stable capture
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `screenshots/${M}/${name}-${info.project.name}.png`, fullPage: true });
  });
}
