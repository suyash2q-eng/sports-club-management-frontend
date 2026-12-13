import { expect, test, type Page } from "@playwright/test";

async function signInAsStaff(page: Page) {
  await page.goto("/login");
  await page.locator('input[name="username"]').fill("staff");
  await page.locator('input[name="password"]').fill("matchday123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function chooseTheme(page: Page, theme: "light" | "dark") {
  const current = await page.locator("html").getAttribute("data-theme");
  if (current !== theme) {
    await page.getByTestId("theme-toggle").click();
  }
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

async function chooseThemeInSettings(page: Page, theme: "Light" | "Dark") {
  if (!(await page.locator(".settings-menu").isVisible())) {
    await page.getByRole("button", { name: "Settings" }).click();
  }
  await page.locator(".settings-menu").getByRole("button", { name: theme, exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme.toLowerCase());
}

async function expectStandaloneHeaderWithinViewport(page: Page, width: number) {
  const actions = page.locator("header nav > div").last();
  const bounds = await actions.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

function contrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const [red, green, blue] = color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    const linear = [red, green, blue].map((channel) => {
      const normalized = channel / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("an unconfigured first visit starts in dark mode before app hydration", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.removeItem("matchday-theme"));
  await page.goto("/", { waitUntil: "domcontentloaded" });

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("matchday-theme"))).toBe("dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#08110c");
});

test("theme toggle is available in every page header and persists across navigation", async ({ page }) => {
  for (const route of ["/", "/login", "/signup"]) {
    await page.goto(route);
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  }

  await page.getByTestId("theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("matchday-theme"))).toBe("light");
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await signInAsStaff(page);
  for (const route of ["/dashboard", "/checkout/bronze", "/receipt/RCPT-A1B2C3D4"]) {
    await page.goto(route);
    await expect(page.getByTestId("theme-toggle")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  }
});

test("standalone page headers fit phone widths in both themes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  for (const theme of ["dark", "light"] as const) {
    await chooseTheme(page, theme);
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/", "/login", "/signup"]) {
        await page.goto(route);
        await expect(page.getByTestId("theme-toggle")).toBeVisible();
        await expectStandaloneHeaderWithinViewport(page, width);
      }
    }
  }

  await signInAsStaff(page);
  for (const theme of ["dark", "light"] as const) {
    await chooseTheme(page, theme);
    for (const width of [375, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/checkout/bronze", "/receipt/RCPT-A1B2C3D4"]) {
        await page.goto(route);
        await expect(page.getByTestId("theme-toggle")).toBeVisible();
        await expectStandaloneHeaderWithinViewport(page, width);
      }
    }
  }
});

test("auth, checkout, and receipt headers do not overflow a phone viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/login", "/signup"]) {
    await page.goto(route);
    await expectStandaloneHeaderWithinViewport(page, 390);
  }

  await signInAsStaff(page);
  for (const route of ["/checkout/bronze", "/receipt/RCPT-A1B2C3D4"]) {
    await page.goto(route);
    await expectStandaloneHeaderWithinViewport(page, 390);
  }
});

test("all authenticated pages stay in the viewport in both themes", async ({ page }) => {
  await signInAsStaff(page);

  const routes = [
    ["/dashboard", "Dashboard"],
    ["/members", "Members"],
    ["/coaches", "Coaches"],
    ["/staff", "Staff"],
    ["/sports", "Sports"],
    ["/facilities", "Facilities"],
    ["/equipment", "Equipment"],
    ["/tournaments", "Tournaments"],
    ["/registrations", "Registrations"],
    ["/sessions", "Training Sessions"],
    ["/attendance", "Attendance"],
    ["/memberships", "Memberships"],
    ["/payments", "Payments"],
    ["/access-denied", "Access denied"],
  ] as const;

  for (const theme of ["dark", "light"] as const) {
    await chooseThemeInSettings(page, theme === "light" ? "Light" : "Dark");
    for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      for (const [route, heading] of routes) {
        await page.evaluate((path) => {
          window.history.pushState({}, "", path);
          window.dispatchEvent(new PopStateEvent("popstate"));
        }, route);
        await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    }
  }
});

async function readSearchContrast(page: Page) {
  const appSearch = page.locator(".app-search").first();
  return appSearch.evaluate((search) => {
    const input = search.querySelector("input");
    return {
      foreground: input ? getComputedStyle(input, "::placeholder").color : "",
      background: getComputedStyle(search).backgroundColor,
      border: getComputedStyle(search).borderTopColor,
    };
  });
}

test("light and dark search placeholders meet AA contrast", async ({ page }) => {
  await signInAsStaff(page);

  for (const theme of ["light", "dark"] as const) {
    await chooseThemeInSettings(page, theme === "light" ? "Light" : "Dark");
    await page.goto("/members");
    const colors = await readSearchContrast(page);
    expect(contrastRatio(colors.foreground, colors.background)).toBeGreaterThanOrEqual(4.5);
  }
});

test("light and dark search field borders are distinguishable from their surfaces", async ({ page }) => {
  await signInAsStaff(page);

  for (const theme of ["light", "dark"] as const) {
    await chooseThemeInSettings(page, theme === "light" ? "Light" : "Dark");
    await page.goto("/members");
    const colors = await readSearchContrast(page);
    expect(contrastRatio(colors.border, colors.background)).toBeGreaterThanOrEqual(3);
  }
});

test("dark-mode accent actions use AA text contrast", async ({ page }) => {
  await signInAsStaff(page);
  await chooseThemeInSettings(page, "Dark");

  await page.goto("/access-denied");
  const actionColors = await page.locator(".btn-accent").evaluate((button) => ({
    foreground: getComputedStyle(button).color,
    background: getComputedStyle(button).backgroundColor,
  }));
  expect(contrastRatio(actionColors.foreground, actionColors.background)).toBeGreaterThanOrEqual(4.5);
});

test("dark-mode coach initials remain distinguishable from their avatar background", async ({ page }) => {
  await signInAsStaff(page);
  await chooseThemeInSettings(page, "Dark");
  await page.goto("/coaches");
  const avatarColors = await page.locator(".coach-index-roster-thumb").first().evaluate((avatar) => ({
    foreground: getComputedStyle(avatar).color,
    background: getComputedStyle(avatar).backgroundColor,
  }));
  expect(contrastRatio(avatarColors.foreground, avatarColors.background)).toBeGreaterThanOrEqual(3);
});

test("settings menu stays inside the viewport on desktop and tablet", async ({ page }) => {
  await signInAsStaff(page);

  for (const [width, height] of [[768, 1024], [1280, 800], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Settings" }).click();
    const bounds = await page.locator(".settings-menu").boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  }
});

test("dark-mode success toast uses a dark semantic surface", async ({ page }) => {
  await signInAsStaff(page);
  await chooseThemeInSettings(page, "Dark");
  await page.goto("/sessions");
  await page.getByRole("button", { name: "New Session" }).click();
  await page.locator("#sf-date").fill("2026-12-12");
  await page.locator("#sf-time").fill("15:30");
  await page.locator("#sf-duration").fill("60");
  await page.getByRole("button", { name: "Save Session" }).click();

  const toast = page.locator('[role="status"] > div').filter({ hasText: "Training session created." });
  await expect(toast).toBeVisible();
  const background = await toast.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(background).toMatch(/\(\s*(?:[0-4]?\d|5\d)\s*,\s*(?:[0-4]?\d|5\d)\s*,\s*(?:[0-4]?\d|5\d)/);
});

test("homepage footer displays the requested creator credit at the right edge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();

  const credit = footer.getByText("by suyash", { exact: true });
  await expect(credit).toBeVisible();
  const [creditBounds, copyrightBounds] = await Promise.all([
    credit.boundingBox(),
    footer.getByText("© 2026 Sports Club, Mumbai").boundingBox(),
  ]);
  expect(creditBounds).not.toBeNull();
  expect(copyrightBounds).not.toBeNull();
  expect(creditBounds!.x).toBeGreaterThan(copyrightBounds!.x);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(footer.getByText("by suyash", { exact: true })).toBeVisible();
});

test("not-found route sets its own document title", async ({ page }) => {
  await page.goto("/missing-theme-audit");
  await expect(page).toHaveTitle("Page not found · Matchday FC");
});
