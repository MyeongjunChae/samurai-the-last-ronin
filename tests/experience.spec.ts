import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

const screenshots = "screenshots";

test.beforeAll(() => {
  fs.mkdirSync(screenshots, { recursive: true });
});

async function waitForScene(page: Page, ms = 1800) {
  await page.waitForTimeout(ms);
}

async function waitForIntro(page: Page) {
  await page.waitForFunction(
    () => document.querySelector(".intro-veil")?.classList.contains("is-done") ?? false,
    undefined,
    { timeout: 60_000 },
  );
}

async function scrollToChapter(page: Page, index: number) {
  await page.evaluate((chapterIndex) => {
    const section = document.querySelectorAll<HTMLElement>(".chapter")[chapterIndex];
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = Math.max(window.innerHeight * 0.4, section.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + span * 0.4 });
  }, index);
  await waitForScene(page, 1900);
}

test.describe("SAMURAI — cinematic experience", () => {
  test("loads hero, canvas, and has no console or network failures", async ({ page }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("requestfailed", (request) => failedRequests.push(`${request.url()} :: ${request.failure()?.errorText}`));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveTitle(/The Last Ronin/);
    await expect(page.getByRole("heading", { level: 1, name: /THE LAST RONIN/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /LAST RONIN A Samurai Legend/i })).toBeVisible();
    await waitForIntro(page);

    const canvas = page.locator("canvas");
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toBeVisible();
    const canvasBox = await canvas.boundingBox();
    expect(canvasBox?.width ?? 0).toBeGreaterThan(1000);
    expect(canvasBox?.height ?? 0).toBeGreaterThan(700);

    await waitForScene(page, 1200);
    await page.screenshot({ path: `${screenshots}/01-hero-desktop.png`, fullPage: false });

    expect(consoleErrors, `Console errors:\n${consoleErrors.join("\n")}`).toEqual([]);
    expect(failedRequests, `Failed requests:\n${failedRequests.join("\n")}`).toEqual([]);
  });

  test("all six chapters render and the camera progresses", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await waitForScene(page, 1200);
    const progressValues: number[] = [];

    for (let index = 0; index < 6; index += 1) {
      await scrollToChapter(page, index);
      const current = Number(
        await page.locator('[role="progressbar"]').getAttribute("aria-valuenow").catch(() => "0"),
      );
      progressValues.push(current);
      const label = page.locator(".scroll-progress__label");
      await expect(label).not.toHaveText("");
      await expect(page.locator(".chapter").nth(index)).toBeVisible();
    }

    expect(progressValues[5]).toBeGreaterThan(progressValues[0]);
    expect(progressValues[5]).toBeGreaterThan(70);

    const chapters = [
      { index: 1, file: "02-bamboo-forest.png" },
      { index: 2, file: "03-samurai-shrine.png" },
      { index: 3, file: "04-enemy-castle.png" },
      { index: 4, file: "05-final-duel.png" },
      { index: 5, file: "06-sunrise-ending.png" },
    ];

    for (const chapter of chapters) {
      await scrollToChapter(page, chapter.index);
      await page.screenshot({ path: `${screenshots}/${chapter.file}`, fullPage: false });
    }
  });

  test("navigation, chapter dialog, and both ending CTAs work", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await page.waitForTimeout(1400);

    const initial = await page.evaluate(() => window.scrollY);
    await page.getByRole("button", { name: "Begin the Journey" }).click();
    await page.waitForTimeout(1800);
    const afterBegin = await page.evaluate(() => window.scrollY);
    expect(afterBegin).toBeGreaterThan(initial + 300);

    await page.getByRole("button", { name: "Chapters", exact: true }).click();
    const chapterDialog = page.getByRole("dialog", { name: "Six Chapters" });
    await expect(chapterDialog).toBeVisible();
    await chapterDialog.getByRole("button", { name: /The Final Duel/ }).click();
    await page.waitForTimeout(2200);
    const duelTop = await page.evaluate(() => {
      const section = document.getElementById("chapter-5");
      return section ? section.getBoundingClientRect().top + window.scrollY : 0;
    });
    const finalDuelPosition = await page.evaluate(() => window.scrollY);
    expect(Math.abs(finalDuelPosition - duelTop)).toBeLessThan(220);

    await scrollToChapter(page, 5);
    await page.getByRole("button", { name: "Walk the Path Again" }).click();
    await page.waitForTimeout(2100);
    const returned = await page.evaluate(() => window.scrollY);
    expect(returned).toBeLessThan(duelTop);
  });

  test("mobile menu, touch layout, and horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${screenshots}/07-hero-mobile.png`, fullPage: false });

    await page.getByRole("button", { name: "Open navigation menu" }).click();
    const mobileDialog = page.getByRole("dialog", { name: "Navigate the legend" });
    await expect(mobileDialog).toBeVisible();
    await mobileDialog.getByRole("button", { name: "Chapters" }).click();
    await expect(page.getByRole("dialog", { name: "Six Chapters" })).toBeVisible();
    await page.keyboard.press("Escape");

    await scrollToChapter(page, 4);
    await page.screenshot({ path: `${screenshots}/08-duel-mobile.png`, fullPage: false });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("all required viewports have no horizontal overflow", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await page.waitForTimeout(900);
    const widths = [320, 360, 375, 390, 414, 430, 480, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920];

    for (const width of widths) {
      await page.setViewportSize({ width, height: width <= 480 ? 800 : 900 });
      await page.waitForTimeout(180);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `Horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });

  test("supports keyboard focus and reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);

    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
    const heroOpacity = await page.locator(".chapter__content").first().evaluate((element) => {
      return getComputedStyle(element).opacity;
    });
    expect(Number(heroOpacity)).toBeGreaterThan(0.9);

    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to story content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });

  test("WebGL failure presents the accessible static edition", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await context.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ): RenderingContext | null {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
        return original.apply(this, [type, ...args] as never) as RenderingContext | null;
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator(".fallback__scene--village")).toHaveClass(/is-active/);
    await expect(page.getByRole("heading", { level: 1, name: /THE LAST RONIN/i })).toBeVisible();
    await expect(page.getByText("Entering the static edition")).toHaveCount(1);
    await page.screenshot({ path: `${screenshots}/09-webgl-fallback.png`, fullPage: false });
    await context.close();
  });

  test("sound control is muted by default and toggles", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await page.waitForTimeout(700);
    const toggle = page.getByRole("button", { name: /enable ambient sound/i });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await page.waitForTimeout(700);
    await expect(page.getByRole("button", { name: /mute ambient sound/i })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: /mute ambient sound/i }).click();
    await expect(page.getByRole("button", { name: /enable ambient sound/i })).toHaveAttribute("aria-pressed", "false");
  });

  test("security headers are present in production", async ({ request }) => {
    const response = await request.get("/");
    expect(response.ok()).toBeTruthy();
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("home page has no serious automated accessibility violations", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForIntro(page);
    await page.waitForTimeout(900);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(
      serious,
      serious
        .map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`)
        .join("\n"),
    ).toEqual([]);
  });
});
