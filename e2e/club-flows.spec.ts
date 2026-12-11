import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, username: "staff" | "member") {
  await page.goto("/login");
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill("matchday123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("member access is separated from staff-only directories", async ({
  page,
}) => {
  await signIn(page, "member");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Members", exact: true }),
  ).toHaveCount(0);

  await page.goto("/members");
  await expect(page).toHaveURL(/\/access-denied$/);
  await expect(
    page.getByRole("heading", { name: "Staff access required" }),
  ).toBeVisible();
});

test("legacy Django login path redirects into the SPA", async ({ page }) => {
  await page.goto("/accounts/login/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("a visitor can create a member account", async ({ page }) => {
  await page.goto("/signup");
  await page.locator('input[name="name"]').fill("Test Member");
  await page.locator('input[name="email"]').fill("new-member@example.test");
  await page.locator('input[name="username"]').fill("newmember");
  await page.locator('input[name="password"]').fill("safePass123");
  await page.locator('input[name="confirm"]').fill("safePass123");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("banner").getByText("newmember", { exact: true }),
  ).toBeVisible();
});

test("member can submit a UPI membership request and open its receipt", async ({
  page,
}) => {
  await signIn(page, "member");
  await page.goto("/checkout/silver");
  await page.locator('input[name="phone"]').fill("9999912345");
  await page.locator('input[name="address"]').fill("Marine Drive, Mumbai");
  await page.locator('input[name="utr"]').fill(`E2E${Date.now()}`);
  await page.getByRole("button", { name: /Submit ₹25 Payment/ }).click();

  await expect(page).toHaveURL(/\/receipt\/UTR-E2E\d+$/);
  await expect(
    page.getByRole("heading", { name: "Membership Receipt" }),
  ).toBeVisible();
  await expect(page.getByText("PENDING VERIFICATION")).toBeVisible();
});

test("staff can create a training session from the schedule", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/sessions");
  await page.getByRole("button", { name: "New Session" }).click();
  await expect(
    page.getByRole("dialog", { name: "New Training Session" }),
  ).toBeVisible();
  await page.locator("#sf-date").fill("2026-12-12");
  await page.locator("#sf-time").fill("15:30");
  await page.locator("#sf-duration").fill("60");
  await page.getByRole("button", { name: "Save Session" }).click();
  await expect(page.getByText("Training session created.")).toBeVisible();
});

test("signed-in home navigation keeps theme and sign-out on the main row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1800, height: 900 });
  await signIn(page, "member");
  await page.goto("/");

  const brand = page.getByRole("link", { name: "Sports Club home" });
  const theme = page.getByRole("button", { name: /Theme:/ });
  const signOut = page.getByRole("button", { name: "Sign out" });
  const [brandBox, themeBox, signOutBox] = await Promise.all([
    brand.boundingBox(),
    theme.boundingBox(),
    signOut.boundingBox(),
  ]);

  expect(brandBox).not.toBeNull();
  expect(themeBox).not.toBeNull();
  expect(signOutBox).not.toBeNull();
  const centerY = (box: NonNullable<typeof brandBox>) => box.y + box.height / 2;
  expect(Math.abs(centerY(themeBox!) - centerY(brandBox!))).toBeLessThan(4);
  expect(Math.abs(centerY(signOutBox!) - centerY(brandBox!))).toBeLessThan(4);
});

test("homepage opens on the cinematic club hero and preserves the main sections", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /EVERY REP IS EARNED/ })).toBeVisible();
  await expect(page.getByTestId("homepage-hero-video")).toBeVisible();
  await expect(page.locator(".cinema-opening").getByRole("link", { name: "Explore memberships" })).toBeVisible();
  await expect(page.locator(".cinema-opening").getByRole("link", { name: "Open club portal" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "More than a place to train." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose a membership" })).toBeVisible();
  await expect(page.getByTestId("tournament-list")).toBeVisible();
});

test("homepage scrubs its pinned video through the story and pauses for reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.addStyleTag({
    content:
      ".homepage-main > section:not(#home) { opacity: 1; transform: none; }",
  });

  const chapter = page.locator(".cinema-chapter");
  const video = page.getByTestId("homepage-hero-video");
  await expect(video.locator('source[type="video/webm"]')).toHaveAttribute(
    "src",
    "/videos/hero-enhanced-1080p48.webm",
  );
  await expect(video.locator('source[type="video/mp4"]')).toHaveAttribute(
    "src",
    "/videos/hero-enhanced-1080p48.mp4",
  );
  await expect
    .poll(() => video.evaluate((element) => element.readyState))
    .toBeGreaterThan(1);
  await expect
    .poll(() => video.evaluate((element) => element.currentSrc))
    .toMatch(/\/videos\/hero-enhanced-1080p48\.webm$/);
  expect(await video.evaluate((element) => ({ paused: element.paused, muted: element.muted, playsInline: element.playsInline, ariaHidden: element.getAttribute("aria-hidden") }))).toEqual({ paused: true, muted: true, playsInline: true, ariaHidden: "true" });

  const scrollDistance = await chapter.evaluate((element) => element.offsetHeight - innerHeight);
  await page.evaluate((distance) => window.scrollTo({ top: distance / 2, behavior: "instant" }), scrollDistance);
  await expect
    .poll(() => chapter.getAttribute("data-stage"))
    .toBe("numbers");
  await expect
    .poll(() => video.evaluate((element) => element.currentTime))
    .toBeGreaterThan(2);
  expect(await chapter.locator(".cinema-pin").evaluate((element) => element.getBoundingClientRect().top)).toBe(0);

  const scrollAtProgress = async (progress: number) => {
    await page.evaluate((ratio) => {
      const section = document.querySelector<HTMLElement>(".cinema-chapter")!;
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: top + (section.offsetHeight - window.innerHeight) * ratio,
        behavior: "instant",
      });
    }, progress);
  };
  const handoffProgress = () =>
    chapter.locator(".cinema-pin").evaluate((element) =>
      Number(element.style.getPropertyValue("--hero-handoff")),
    );
  const incomingOpacity = () =>
    page.locator("#why-join").evaluate((element) =>
      Number(getComputedStyle(element).opacity),
    );
  await scrollAtProgress(0.75);
  await expect.poll(handoffProgress).toBe(0);
  await scrollAtProgress(0.85);
  await expect.poll(handoffProgress).toBeCloseTo(0.25, 1);
  await expect.poll(incomingOpacity).toBeCloseTo(0.25, 1);
  await scrollAtProgress(0.95);
  await expect.poll(handoffProgress).toBeCloseTo(0.75, 1);
  await scrollAtProgress(1);
  await expect.poll(handoffProgress).toBeCloseTo(1, 5);
  await expect
    .poll(() => page.locator("#why-join").evaluate((element) => element.getBoundingClientRect().top))
    .toBeLessThan(await page.evaluate(() => window.innerHeight / 2));
  await scrollAtProgress(0.85);
  await expect.poll(handoffProgress).toBeCloseTo(0.25, 1);
  await scrollAtProgress(0.75);
  await expect.poll(handoffProgress).toBe(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await scrollAtProgress(0.85);
  await expect.poll(handoffProgress).toBeCloseTo(0.25, 1);
  await scrollAtProgress(1);
  await expect.poll(handoffProgress).toBeCloseTo(1, 5);
  await expect
    .poll(() => page.locator("#why-join").evaluate((element) => element.getBoundingClientRect().top))
    .toBeLessThan(await page.evaluate(() => window.innerHeight / 2));
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth === window.innerWidth,
    ),
  ).toBe(true);
  expect(
    await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth),
  ).toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => video.evaluate((element) => element.currentTime)).toBeCloseTo(1, 1);
  expect(await video.evaluate((element) => element.paused)).toBe(true);
  expect(await page.locator(".cinema-marquee-track").evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
  expect(await page.locator(".cinema-motion-toggle").isDisabled()).toBe(true);
  await expect(page.locator(".cinema-stat-line strong").nth(2)).toHaveText("2,400+");
});

test("homepage keeps coach controls and tournament rows compact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/");

  await page.getByRole("button", { name: "02 Archery coach Archery" }).click();
  const coachButton = page.getByRole("button", { name: "View coach profile" });
  await expect(coachButton).toBeVisible();
  await coachButton.click();
  await expect(
    page.getByRole("dialog", { name: "Archery coach" }),
  ).toBeVisible();

  const tournamentList = page.getByTestId("tournament-list");
  const listBounds = await tournamentList.boundingBox();
  expect(listBounds).not.toBeNull();
  expect(listBounds!.width).toBeLessThanOrEqual(1024);

  await page.getByRole("button", { name: "Close coach profile" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "01 Football coach Football" }).click();
  const artwork = page.locator(".coach-artwork");
  const actionPhoto = page.locator(".coach-action-image");
  await expect(actionPhoto).toBeVisible();
  const [artworkBounds, imageBounds] = await Promise.all([
    artwork.boundingBox(),
    actionPhoto.boundingBox(),
  ]);
  expect(artworkBounds).not.toBeNull();
  expect(imageBounds).not.toBeNull();
  expect(imageBounds!.x).toBeCloseTo(artworkBounds!.x, 0);
  expect(imageBounds!.width).toBeGreaterThanOrEqual(artworkBounds!.width * 0.98);
});
