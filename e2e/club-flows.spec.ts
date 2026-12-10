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
  await expect(page.getByRole("link", { name: "Members" })).toHaveCount(0);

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
