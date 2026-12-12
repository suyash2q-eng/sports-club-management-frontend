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

  for (const restrictedPath of ["/members", "/memberships", "/payments"]) {
    await page.goto(restrictedPath);
    await expect(page).toHaveURL(/\/access-denied$/);
    await expect(
      page.getByRole("heading", { name: "Staff access required" }),
    ).toBeVisible();
  }

  await page.goto("/staff");
  await expect(
    page.getByText("Staff details are limited to staff accounts."),
  ).toBeVisible();
  await expect(page.getByText("9100000005")).toHaveCount(0);
  await expect(page.getByText("₹43,000")).toHaveCount(0);
});

test("staff can search, filter, and open linked member profile records", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/members");

  await expect(page.getByRole("button", { name: "Directory" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("heading", { name: "Aarav Mehta" })).toBeVisible();
  await page.getByRole("button", { name: /Diya Sharma/ }).click();
  await expect(page.getByRole("heading", { name: "Diya Sharma" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Membership history" })).toBeVisible();
  await expect(
    page
      .getByRole("complementary", { name: "Diya Sharma member profile" })
      .getByRole("link", { name: "Attendance" }),
  ).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search member directory" });
  await search.fill("Aarav");
  await expect(page.locator(".member-roster-card")).toHaveCount(1);
  await page.getByLabel("SPORT IN ATTENDANCE").selectOption("Football");
  await expect(page.getByRole("heading", { name: "Aarav Mehta" })).toBeVisible();
  await page.getByLabel("SPORT IN ATTENDANCE").selectOption("Cricket");
  await expect(page.getByRole("heading", { name: "Nothing matches these filters." })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".member-roster-card")).toHaveCount(18);

  await page.getByRole("button", { name: "List view" }).click();
  await expect(
    page.getByRole("region", { name: /table; horizontally scroll to see all columns/ }),
  ).toBeVisible();
});

test("coach profiles use professional seed names, assessment labels, and session links", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/coaches");

  await expect(page.getByRole("heading", { name: "Kabir Khanna" })).toBeVisible();
  await page.getByRole("button", { name: /Riya Mehta/ }).click();
  await expect(page.getByRole("heading", { name: "Riya Mehta" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Training calendar" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Facilities" })).toBeVisible();
  await expect(page.getByText(/not measured or verified coach assessments/i)).toBeVisible();
  await expect(page.getByText(/Ego Jinpachi|SCOUTING PARAMETERS|RANK BANDS/i)).toHaveCount(0);
});

test("tournament showcase uses scheduled dates without inventing a countdown", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/tournaments");

  await expect(page.getByRole("heading", { name: "Hoop Fest 3x3" })).toBeVisible();
  await expect(page.getByText(/days until start/i)).toHaveCount(0);
  await expect(page.getByText("Hoop Arena", { exact: true })).toBeVisible();
});

test("staff membership page leads with plans and searchable subscription details", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/memberships");

  await expect(page.getByRole("button", { name: "Plan overview" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("button", { name: /Bronze OFF-PEAK/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Silver ALL-DAY/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Gold Most popular/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /₹10 \/ 30 days/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /₹25 \/ 30 days/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /₹50 \/ 30 days/ })).toBeVisible();
  await expect(page.getByText("Aarav Mehta").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Payment review" })).toBeVisible();
});

test("staff payment center keeps stored statuses and pending approval actions clear", async ({
  page,
}) => {
  await signIn(page, "staff");
  await page.goto("/payments");

  await expect(page.getByRole("button", { name: "Payment review" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("region", { name: "Payment status summary" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open receipt" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reject" })).toBeVisible();
  await expect(page.getByText(/does not initiate a payment/i)).toBeVisible();
  await page.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Payment approved.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await expect(
    page.locator(".payment-detail > header").getByText("paid", { exact: true }),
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

test("mobile settings menu fits the viewport and dismisses on Escape", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, "member");
  await page.getByRole("button", { name: "Settings" }).click();

  const settings = page.getByRole("button", { name: "Settings" });
  await expect(page.getByRole("group", { name: "Theme" })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth === innerWidth),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(settings).toHaveAttribute("aria-expanded", "false");
});

test("homepage opens on the cinematic club hero and preserves the main sections", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /EVERY REP IS EARNED/ })).toBeVisible();
  await expect(page.getByTestId("homepage-hero-video")).toBeVisible();
  await expect(page.locator(".cinema-opening").getByRole("link", { name: "Explore memberships" })).toBeVisible();
  await expect(page.locator(".cinema-opening").getByRole("link", { name: "Open club portal" })).toBeVisible();
  await expect(page.locator(".cinema-numbers")).toHaveCSS("opacity", "0");
  await expect(page.getByRole("heading", { name: "More than a place to train." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Choose a membership" })).toBeVisible();
  await expect(page.getByTestId("tournament-list")).toBeVisible();
  await expect(page.getByRole("link", { name: "View event" }).first()).toHaveAttribute("href", "#login");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Admin", exact: true }),
  ).toHaveCount(0);
});

test("homepage feature selector shows real photography and animates every scene", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#why-join").scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.locator("#why-join").evaluate((section) => (section as HTMLElement).inert))
    .toBe(false);

  const visual = page.locator(".why-visual");
  const photo = visual.locator(".why-photo");
  await expect(photo).toHaveAttribute("src", "/images/homepage-coaching.jpg");
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(photo).toHaveCSS("animation-name", "feature-media-in");
  await expect(visual.locator(".why-motion")).toHaveAttribute("data-scene", "coaching");
  await expect(visual.locator(".why-motion")).toHaveCSS("animation-name", "why-scene-enter");
  await expect(visual.locator(".why-route").first()).toHaveCSS("animation-name", "route-travel");

  await page.getByRole("button", { name: /Room to play/ }).click();
  await expect(photo).toHaveAttribute("src", "/images/homepage-courts.jpg");
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(visual.locator(".why-motion")).toHaveAttribute("data-scene", "space");
  await expect(visual.locator(".why-motion")).toHaveCSS("animation-name", "why-scene-enter");

  await page.getByRole("button", { name: /Club life/ }).click();
  await expect(photo).toHaveAttribute("src", "/images/homepage-club-team.jpg");
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(visual.locator(".why-motion")).toHaveAttribute("data-scene", "club");
  await expect(visual.locator(".why-motion")).toHaveCSS("animation-name", "why-scene-enter");
});

test("sports gallery expands each real-photo card as the visitor scrolls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  const section = page.locator("#sports");
  const cards = section.locator(".homepage-sport-card");
  await expect(cards).toHaveCount(4);

  const scrollToStage = async (index: number) => {
    await page.evaluate((stageIndex) => {
      const track = document.querySelector<HTMLElement>(".homepage-sports-track")!;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const travel = track.offsetHeight - window.innerHeight;
      window.scrollTo({
        top: top + travel * ((stageIndex + 0.1) / 4),
        behavior: "instant",
      });
    }, index);
  };

  const sports = ["football", "tennis", "swimming", "basketball"] as const;
  for (const [index, sport] of sports.entries()) {
    await scrollToStage(index);
    const activeCard = section.locator('.homepage-sport-card[aria-current="step"]');
    await expect(activeCard).toHaveAttribute("data-sport", sport);
    const photo = activeCard.locator("img");
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }

  await scrollToStage(0);
  await expect.poll(async () => {
    const active = await section.locator('.homepage-sport-card[aria-current="step"]').boundingBox();
    const compact = await cards.nth(1).boundingBox();
    return active && compact ? active.width / compact.width : 0;
  }).toBeGreaterThan(2);
  const activeBounds = await section.locator('.homepage-sport-card[aria-current="step"]').boundingBox();
  const compactBounds = await cards.nth(1).boundingBox();
  expect(activeBounds).not.toBeNull();
  expect(compactBounds).not.toBeNull();
  expect(activeBounds!.width).toBeGreaterThan(compactBounds!.width * 2);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => section.locator(".homepage-sports-stage").evaluate((stage) => getComputedStyle(stage).position)).toBe("relative");
  await expect.poll(() => section.locator(".homepage-sports-track").evaluate((track) => track.clientHeight)).toBeLessThan(1800);
});

test("mobile sports gallery keeps four readable cards in normal page flow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const section = page.locator("#sports");
  const cards = section.locator(".homepage-sport-card");
  await expect(cards).toHaveCount(4);
  expect(
    await section.evaluate((element) => getComputedStyle(element.querySelector(".homepage-sports-stage")!).position),
  ).not.toBe("sticky");
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);

  for (let index = 0; index < 4; index += 1) {
    const card = cards.nth(index);
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("img")).toBeVisible();
    await expect.poll(() => card.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }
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
  await expect
    .poll(() => page.locator("#why-join").evaluate((element) => (element as HTMLElement).inert))
    .toBe(true);
  await scrollAtProgress(0.85);
  await expect.poll(handoffProgress).toBeCloseTo(0.25, 1);
  await expect.poll(incomingOpacity).toBeCloseTo(0.25, 1);
  await expect
    .poll(() => page.locator("#why-join").evaluate((element) => (element as HTMLElement).inert))
    .toBe(false);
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

  await page.getByRole("button", { name: /Riya Mehta Archery/ }).click();
  const coachButton = page.getByRole("button", { name: "View coach profile" });
  await expect(coachButton).toBeVisible();
  await coachButton.click();
  await expect(
    page.getByRole("dialog", { name: "Riya Mehta" }),
  ).toBeVisible();

  const tournamentList = page.getByTestId("tournament-list");
  const listBounds = await tournamentList.boundingBox();
  expect(listBounds).not.toBeNull();
  expect(listBounds!.width).toBeLessThanOrEqual(1024);

  await page.getByRole("button", { name: "Close coach profile" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Kabir Khanna Football/ }).click();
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

test("desktop sidebar keeps only the club mark and floats without shifting content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signIn(page, "staff");
  await page.goto("/dashboard");

  const rail = page.locator(".rail");
  const main = page.locator(".main-area");
  const toggle = rail.getByRole("button", { name: "Expand navigation" });
  await page.mouse.move(900, 400);
  await expect(rail).toHaveCSS("width", "84px");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const collapsedMain = await main.boundingBox();
  expect(collapsedMain).not.toBeNull();
  await expect(rail.getByText("SPORTS CLUB", { exact: true })).toHaveCount(0);

  await page.mouse.move(40, 500);
  await expect(rail).toHaveCSS("width", "84px");
  await toggle.click();
  await expect(rail).toHaveClass(/is-expanded/);
  await expect(rail.getByRole("button", { name: "Collapse navigation" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(rail).toHaveCSS("width", "252px");
  const [expandedRail, centeredBrand] = await Promise.all([
    rail.boundingBox(),
    rail.locator(".brand-badge").boundingBox(),
  ]);
  expect(expandedRail).not.toBeNull();
  expect(centeredBrand).not.toBeNull();
  expect(Math.abs(expandedRail!.x + expandedRail!.width / 2 - centeredBrand!.x - centeredBrand!.width / 2)).toBeLessThan(1);

  await page.mouse.move(900, 400);
  await expect(rail).toHaveCSS("width", "252px");
  const expandedMain = await main.boundingBox();
  expect(expandedMain).not.toBeNull();
  expect(expandedMain!.x).toBeCloseTo(collapsedMain!.x, 0);

  await rail.getByRole("button", { name: "Collapse navigation" }).click();
  await expect(rail).toHaveCSS("width", "84px");
  const finalMain = await main.boundingBox();
  expect(finalMain).not.toBeNull();
  expect(finalMain!.x).toBeCloseTo(collapsedMain!.x, 0);

  const expandButton = rail.getByRole("button", { name: "Expand navigation" });
  await expandButton.focus();
  await expect(rail).toHaveCSS("width", "84px");
  await page.keyboard.press("Enter");
  await expect(rail).toHaveCSS("width", "252px");
  await page.keyboard.press("Space");
  await expect(rail).toHaveCSS("width", "84px");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => rail.evaluate((element) => getComputedStyle(element).transitionDuration))
    .toMatch(/^(0s)(, 0s)*$/);
});

test("authenticated route transitions support browser Back and Forward", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await signIn(page, "staff");
  await expect(page.getByRole("heading", { name: "The club, in play." })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 420, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(420);

  const navigation = page.getByRole("complementary", { name: "Main navigation" });
  await navigation.getByRole("link", { name: "Coaches" }).click();
  await expect(page).toHaveURL(/\/coaches$/);
  await expect(page.getByRole("heading", { name: "Coaches" })).toBeVisible();
  await navigation.getByRole("link", { name: "Sports" }).click();
  await expect(page).toHaveURL(/\/sports$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/coaches$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(420);
  await page.goForward();
  await expect(page).toHaveURL(/\/coaches$/);
});

test("staff workspaces remain within a 390px viewport with hidden scrollbars", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, "staff");
  await page.getByRole("button", { name: "Open menu" }).click();
  const rail = page.locator(".rail");
  await expect(rail).toHaveClass(/is-open/);
  const [openRail, centeredBrand] = await Promise.all([
    rail.boundingBox(),
    rail.locator(".brand-badge").boundingBox(),
  ]);
  expect(openRail).not.toBeNull();
  expect(centeredBrand).not.toBeNull();
  expect(Math.abs(openRail!.x + openRail!.width / 2 - centeredBrand!.x - centeredBrand!.width / 2)).toBeLessThan(1);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(rail).not.toHaveClass(/is-open/);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.keyboard.press("Escape");

  const routes = [
    ["/dashboard", "Dashboard"],
    ["/members", "Members"],
    ["/coaches", "Coaches"],
    ["/staff", "Staff"],
    ["/sports", "Sports"],
    ["/facilities", "Facilities"],
    ["/equipment", "Equipment"],
    ["/sessions", "Training Sessions"],
    ["/attendance", "Attendance"],
    ["/tournaments", "Tournaments"],
    ["/registrations", "Registrations"],
    ["/memberships", "Memberships"],
    ["/payments", "Payments"],
  ] as const;

  for (const [route, title] of routes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth === innerWidth),
      `${route} must not create page-level horizontal overflow`,
    ).toBe(true);
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarWidth),
      `${route} should retain scrolling without a visible scrollbar`,
    ).toBe("none");
  }
});
