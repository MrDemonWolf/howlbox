import { expect, test } from "@playwright/test";

test("design system follows the site theme and fits a phone", async ({
	page,
}) => {
	await page.emulateMedia({ colorScheme: "light" });
	const response = await page.goto("./design-system/");
	expect(response?.status()).toBe(200);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Design system",
	);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		"https://howlbox.mrdemonwolf.dev/design-system/",
	);
	await expect(
		page.getByRole("textbox", { name: "Channel example" }),
	).toHaveValue("your_channel");
	await page.getByRole("button", { name: "Switch to dark mode" }).click();
	await expect(page.locator("html")).toHaveClass(/dark/);
	await page.reload();
	await expect(page.locator("html")).toHaveClass(/dark/);
	await page.setViewportSize({ width: 320, height: 800 });
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(320);
});
