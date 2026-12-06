import { test, expect } from "@playwright/test";

test.describe("paniund Smoke Suite", () => {
  test("landing page loads without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/paniund/i);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test("demo login -> dashboard -> profile hydration & admin gate", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /Explore Demo Workspace/i }).click();
    await page.waitForURL("**/dashboard");

    // Profile hydration
    await page.goto("/dashboard/profile");
    await expect(page.locator('input[name="email"], input[type="email"]').first()).toHaveValue(
      "demo@paniund.com"
    );

    // Admin RBAC gate
    await page.goto("/admin");
    await expect(page.getByText(/Admin Access Required/i)).toBeVisible();
  });
});
