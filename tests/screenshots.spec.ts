import { test } from "@playwright/test";

// Full-page captures for design review: screenshots/<milestone>/<page>-<project>.png (gitignored)
const PAGES = { home: "/", styleguide: "/styleguide" };

for (const [name, path] of Object.entries(PAGES)) {
  test(`screenshot ${name}`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // settle FocusPull etc. for a stable capture
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: `screenshots/m1/${name}-${info.project.name}.png`, fullPage: true });
  });
}
