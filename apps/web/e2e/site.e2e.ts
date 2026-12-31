import { expect, test } from "@playwright/test";

const basePathPart = (process.env.BASE_PATH ?? "/").replace(/^\/+|\/+$/g, "");
const siteBasePath = basePathPart ? `/${basePathPart}` : "";
const baseURL = `http://127.0.0.1:${process.env.E2E_PORT ?? "4173"}${siteBasePath}/`;
const docsPath = `${siteBasePath}/docs`;

test("landing page opens Docs from its main actions", async ({ page }) => {
	await page.goto("./");

	await expect(page.getByRole("heading", { level: 1 })).toContainText(
		"The whole overlay",
	);
	await page.getByRole("link", { name: "Read the docs" }).click();
	await expect(page).toHaveURL(new URL("docs/", baseURL).toString());
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"HowlBox documentation",
	);
});

test("Docs redirects its old custom badge deep link", async ({ page }) => {
	await page.goto("./docs/#badge-art");

	await expect(page).toHaveURL(
		new URL("docs/custom-badges/#badge-art", baseURL).toString(),
	);
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Custom badge art",
	);
	await expect(page.locator("#badge-art")).toBeAttached();
});

test("Fumadocs static search includes the URL reference", async ({ page }) => {
	await page.goto("./docs/");
	const response = await page.request.get(
		new URL(`${docsPath}/api/search`, baseURL).toString(),
	);
	await expect(response).toBeOK();
	const index = (await response.text()).toLowerCase();
	expect(index).toContain("scrollspeed");
	expect(index).toContain("custom badge art");
});

test("Fumadocs keeps its pages, metadata, assets and search under BASE_PATH", async ({
	page,
}) => {
	const siteOrigin = new URL(baseURL).origin;
	const sitePrefix = siteBasePath ? `${siteBasePath}/` : "/";
	const escapedPaths: string[] = [];
	await page.route("**/*", async (route) => {
		const requestUrl = new URL(route.request().url());
		if (
			requestUrl.origin === siteOrigin &&
			!requestUrl.pathname.startsWith(sitePrefix)
		) {
			escapedPaths.push(requestUrl.pathname);
			await route.abort();
			return;
		}
		await route.continue();
	});

	await page.goto("./");
	await page.getByRole("link", { name: "Read the docs" }).click();
	await expect(page).toHaveURL(new URL("docs/", baseURL).toString());
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		`https://howlbox.mrdemonwolf.dev${docsPath}/`,
	);
	await expect(
		page.locator('link[rel="stylesheet"][href*="/_next/static/"]').first(),
	).toHaveAttribute("href", new RegExp(`^${docsPath}/_next/static/`));
	const response = await page.request.get(
		new URL(`${docsPath}/api/search`, baseURL).toString(),
	);
	await expect(response).toBeOK();

	await page.goto("./docs/getting-started/");
	const configuratorLink = page.locator('article a[href$="/config/"]').first();
	await expect(configuratorLink).toHaveAttribute(
		"href",
		`${siteBasePath}/config/`,
	);
	await configuratorLink.click();
	await expect(page).toHaveURL(new URL("config/", baseURL).toString());

	await page.goto("./docs/themes/");
	const landingLink = page.locator('article a[href$="/#themes"]').first();
	await expect(landingLink).toHaveAttribute("href", `${siteBasePath}/#themes`);
	await landingLink.click();
	await expect(page).toHaveURL(new URL("#themes", baseURL).toString());
	expect(escapedPaths).toEqual([]);
});

test("Fumadocs search finds URL parameters", async ({ page }) => {
	await page.goto("./docs/");
	await page.locator("[data-search-full]").click();
	const dialog = page.getByRole("dialog");
	await dialog.getByRole("textbox").fill("scrollspeed");
	await expect(dialog).toContainText("Overlay URL reference");
});

test("Fumadocs pages fit a 320px viewport", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto("./docs/url-reference/");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Overlay URL reference",
	);
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth),
	).toBeLessThanOrEqual(320);
});

test("builder explains the required channel and writes its URL", async ({
	page,
}) => {
	await page.goto("./config/");

	await expect(page.getByRole("alert")).toContainText(
		"Twitch channel is required",
	);
	await page.getByLabel(/Twitch channel/).fill("wolf_friend");
	await expect(
		page.getByRole("region", { name: "Generated overlay URL" }),
	).toContainText(/channel=wolf_friend/);
	await expect(
		page.getByRole("link", { name: "Open preview" }),
	).not.toHaveAttribute("aria-disabled", "true");
});

test("builder imports a legacy Pages link and emits the custom-domain URL", async ({
	page,
}) => {
	await page.goto("./config/");
	await page.getByText("Import an existing link", { exact: true }).click();
	await page
		.getByRole("textbox", { name: "Existing overlay URL" })
		.fill(
			"https://mrdemonwolf.github.io/howlbox/overlay?channel=wolf_friend&theme=neon&bg=panel",
		);
	await page.getByRole("button", { name: "Load" }).click();

	await expect(
		page.getByRole("region", { name: "Generated overlay URL" }),
	).toContainText(
		"https://howlbox.mrdemonwolf.dev/overlay?channel=wolf_friend&theme=neon&bg=panel",
	);
});

test("mobile builder reaches preview and settings by keyboard", async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto("./config/");

	const channel = page.getByLabel(/Twitch channel/);
	await expect(channel).toBeInViewport();
	const importSummary = page.getByText("Import an existing link", {
		exact: true,
	});
	await expect(importSummary.locator("..")).not.toHaveAttribute("open", "");
	await expect(
		page.getByRole("textbox", { name: "Existing overlay URL" }),
	).toBeHidden();
	const channelBounds = await channel.boundingBox();
	const importBounds = await importSummary.boundingBox();
	expect(channelBounds?.y).toBeLessThan(importBounds?.y ?? 0);

	await channel.fill("wolf_friend");
	const jump = page.getByRole("link", { name: "Preview and copy URL" });
	await jump.focus();
	await page.keyboard.press("Enter");
	await expect(page.locator("#config-output")).toBeFocused();
	await expect(page.locator("#config-output")).toBeInViewport();
	await page.keyboard.press("Tab");
	const back = page.getByRole("link", { name: "Back to settings" });
	await expect(back).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.locator("#config-settings")).toBeFocused();
	await page.keyboard.press("Tab");
	await expect(channel).toBeFocused();

	for (const width of [320, 390]) {
		await page.setViewportSize({ width, height: 844 });
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth),
		).toBeLessThanOrEqual(width);
	}
	await page.setViewportSize({ width: 1440, height: 1000 });
	await expect(jump).toBeHidden();
	await expect(back).toBeHidden();
});

for (const channel of ["", "wolf_friend"]) {
	test(`builder selects exact copy fallback ${channel ? "with" : "without"} a channel`, async ({
		page,
	}) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				value: {
					writeText: async () => {
						throw new DOMException("Denied", "NotAllowedError");
					},
				},
				configurable: true,
			});
		});
		await page.goto("./config/");
		if (channel) await page.getByLabel(/Twitch channel/).fill(channel);
		const liveUrl = (
			await page
				.getByRole("region", { name: "Generated overlay URL" })
				.innerText()
		).trim();
		const fallback = page.getByRole("textbox", { name: "Copy URL manually" });
		const actions = channel ? ["Copy URL", "Copy test URL"] : ["Copy test URL"];
		if (!channel)
			await expect(
				page.getByRole("button", { name: "Copy URL", exact: true }),
			).toBeDisabled();
		for (const action of actions) {
			await page.getByRole("button", { name: action, exact: true }).click();
			const expected =
				action === "Copy test URL" ? `${liveUrl}&demo=true` : liveUrl;
			await expect(fallback).toHaveValue(expected);
			await expect(fallback).toHaveAttribute("readonly", "");
			await expect(fallback).toBeFocused();
			await expect
				.poll(() =>
					fallback.evaluate((node: HTMLInputElement) =>
						node.value.slice(node.selectionStart ?? 0, node.selectionEnd ?? 0),
					),
				)
				.toBe(expected);
		}
		await page.getByLabel(/Twitch channel/).fill("updated_wolf");
		await expect(fallback).toBeHidden();
	});
}

for (const method of ["typed", "pasted"]) {
	test(`builder undoes a ${method} import and rejects invalid input`, async ({
		page,
	}) => {
		await page.routeWebSocket("wss://**/*", () => {});
		await page.goto("./config/?theme=neon&variant=cyan");
		const channel = page.getByLabel(/Twitch channel/);
		await channel.fill("original_wolf");
		const liveToggle = page.getByRole("checkbox", {
			name: "Use live Twitch chat",
		});
		await liveToggle.check();
		const output = page.getByRole("region", { name: "Generated overlay URL" });
		const originalUrl = await output.innerText();
		await page.getByText("Import an existing link", { exact: true }).click();
		const input = page.getByRole("textbox", { name: "Existing overlay URL" });
		const importedUrl =
			"https://mrdemonwolf.github.io/howlbox/overlay?channel=other_wolf&theme=terminal&bg=panel&max=25&badges=false";
		if (method === "typed") {
			await input.fill(importedUrl);
			await page.getByRole("button", { name: "Load", exact: true }).click();
		} else {
			await input.evaluate((node, url) => {
				const clipboardData = new DataTransfer();
				clipboardData.setData("text", url);
				node.dispatchEvent(
					new ClipboardEvent("paste", {
						clipboardData,
						bubbles: true,
						cancelable: true,
					}),
				);
			}, importedUrl);
		}
		await expect(channel).toHaveValue("other_wolf");
		await expect(output).toContainText("max=25");
		await expect(
			page.getByRole("checkbox", { name: "Show badges", exact: true }),
		).not.toBeChecked();
		await expect(liveToggle).toBeChecked();
		await liveToggle.uncheck();
		await page.getByRole("button", { name: "Undo", exact: true }).click();
		await expect(channel).toHaveValue("original_wolf");
		await expect(output).toHaveText(originalUrl);
		await expect(liveToggle).toBeChecked();
		await expect(page.locator(".hb-root")).toHaveAttribute(
			"data-variant",
			"cyan",
		);

		await input.fill("https://example.com/not-an-overlay");
		await page.getByRole("button", { name: "Load", exact: true }).click();
		await expect(
			page.getByText("That does not look like an overlay URL", { exact: true }),
		).toBeVisible();
		await expect(output).toHaveText(originalUrl);
		await expect(liveToggle).toBeChecked();
	});
}

test("builder restores imported settings and live mode after reset Undo", async ({
	page,
}) => {
	await page.routeWebSocket("wss://**/*", () => {});
	await page.goto("./config/");
	await page.getByText("Import an existing link", { exact: true }).click();
	await page
		.getByRole("textbox", { name: "Existing overlay URL" })
		.fill(
			"https://howlbox.mrdemonwolf.dev/overlay?channel=wolf_friend&theme=neon&variant=cyan&bg=panel&max=25&badges=false",
		);
	await page.getByRole("button", { name: "Load", exact: true }).click();
	const output = page.getByRole("region", { name: "Generated overlay URL" });
	const importedUrl = await output.innerText();
	const liveToggle = page.getByRole("checkbox", {
		name: "Use live Twitch chat",
	});
	await liveToggle.check();
	await page.getByRole("button", { name: "Reset", exact: true }).click();
	await expect(page.getByLabel(/Twitch channel/)).toHaveValue("");
	await expect(liveToggle).not.toBeChecked();
	await page
		.locator("[data-sonner-toast]")
		.filter({ hasText: "Reset to defaults" })
		.getByRole("button", { name: "Undo", exact: true })
		.click();
	await expect(output).toHaveText(importedUrl);
	await expect(liveToggle).toBeChecked();
	await expect(page.locator(".hb-root")).toHaveAttribute("data-theme", "neon");
	await expect(page.locator(".hb-root")).toHaveAttribute(
		"data-variant",
		"cyan",
	);
	await expect(
		page.getByRole("checkbox", { name: "Show badges", exact: true }),
	).not.toBeChecked();
});

test("builder switches its preview between demo and live chat", async ({
	page,
}) => {
	await page.route("**/*", (route) =>
		route.request().url().startsWith(baseURL)
			? route.continue()
			: route.abort(),
	);
	let liveSocketAttempts = 0;
	// Leave the mock socket open; closing it triggers the chat retry policy.
	await page.routeWebSocket("wss://**/*", () => {
		liveSocketAttempts += 1;
	});
	await page.goto("./config/");

	const preview = page.locator(".hb-root");
	await expect
		.poll(() => preview.evaluate((node) => node.getBoundingClientRect().height))
		.toBeLessThanOrEqual(500);
	const liveToggle = page.getByRole("checkbox", {
		name: "Use live Twitch chat",
	});
	await expect(liveToggle).not.toBeChecked();
	const demoNames = preview.locator(".hb-name");
	await expect(demoNames.nth(0)).toHaveText("MoonHowler");
	await expect(demoNames.nth(1)).toHaveText("MoonHowler");
	await expect(demoNames.nth(2)).toHaveText("MoonHowler");
	await expect(demoNames.nth(3)).toHaveText("LunaTheWolf");
	await expect(preview.getByText("MrDemonWolf", { exact: true })).toBeVisible();
	await expect(preview.locator(".hb-owner-badge").first()).toHaveAttribute(
		"aria-label",
		"MrDemonWolf owner badge",
	);
	await expect(
		preview
			.locator(
				'.hb-owner-badge img[src="https://www.mrdemonwolf.com/wp-content/uploads/2022/12/logo.svg"]',
			)
			.first(),
	).toBeVisible();

	await liveToggle.check();
	await expect(preview).toContainText(
		"Enter a valid Twitch channel to preview live chat.",
	);
	await page.clock.install();
	const channelInput = page.getByLabel(/Twitch channel/);
	await channelInput.fill("old_channel");
	await page.clock.fastForward(500);
	await expect.poll(() => liveSocketAttempts).toBe(1);
	await expect(preview.locator(".hb-status")).toBeVisible();
	await expect(preview.getByText("MrDemonWolf", { exact: true })).toHaveCount(
		0,
	);

	// While editing to another channel, an invalid intermediate value keeps
	// the last settled connection until the new login has been stable for 500ms.
	await channelInput.fill("new_channel!");
	await expect(liveToggle).toHaveAccessibleDescription(
		/preview stays on the last valid channel/,
	);
	await channelInput.fill("new_channel");
	await page.clock.fastForward(499);
	await expect.poll(() => liveSocketAttempts).toBe(1);
	await page.clock.fastForward(1);
	await expect.poll(() => liveSocketAttempts).toBe(2);

	await liveToggle.uncheck();
	await expect(preview.getByText("MrDemonWolf", { exact: true })).toBeVisible();
});

test("overlay gives setup guidance when no channel is configured", async ({
	page,
}) => {
	await page.goto("./overlay/?theme=invalid");

	await expect(page.getByRole("alert")).toContainText(
		"Add ?channel=your_twitch_name",
	);
});

test("overlay renders its active theme and URL settings offline", async ({
	page,
}) => {
	await page.route("**/*", (route) =>
		route.request().url().startsWith(baseURL)
			? route.continue()
			: route.abort(),
	);
	await page.routeWebSocket("wss://**/*", (socket) =>
		socket.close({ code: 1000, reason: "external chat blocked in E2E" }),
	);
	await page.goto(
		"./overlay/?channel=wolf_friend&theme=neon&variant=cyan&layout=stacked&align=right&bg=off",
	);

	const root = page.locator(".hb-root");
	await expect(root).toBeVisible();
	await expect(root).toHaveAttribute("data-theme", "neon");
	await expect(root).toHaveAttribute("data-variant", "cyan");
	await expect(root).toHaveAttribute("data-layout", "stacked");
	await expect(root).toHaveAttribute("data-align", "right");
	await expect(root).toHaveAttribute("data-bg", "off");
});

test("legal link hover only highlights the hovered link", async ({ page }) => {
	await page.goto("./privacy/");
	const content = page.locator("#main");
	const discord = content.getByRole("link", {
		name: "Discord",
		exact: true,
	});
	const site = content.getByRole("link", {
		name: "mrdemonwolf.com",
		exact: true,
	});
	const color = (link: typeof discord) =>
		link.evaluate((node) => getComputedStyle(node).color);
	const discordColor = await color(discord);
	const siteColor = await color(site);

	await discord.hover();
	await expect.poll(() => color(discord)).not.toBe(discordColor);
	await expect.poll(() => color(site)).toBe(siteColor);
});

for (const width of [320, 390]) {
	for (const colorScheme of ["light", "dark"] as const) {
		test(`mobile docs search and copy fade at ${width}px in ${colorScheme}`, async ({
			page,
			context,
		}) => {
			await context.grantPermissions(["clipboard-read", "clipboard-write"]);
			await page.setViewportSize({ width, height: 760 });
			await page.emulateMedia({ colorScheme });
			await page.goto("./docs/");
			await page.getByRole("button", { name: "Open Search" }).first().click();
			const dialog = page.getByRole("dialog");
			await dialog.getByRole("textbox").fill("fade");
			await dialog.getByText("fade", { exact: true }).first().click();
			await expect(page).toHaveURL(/url-reference\/#fade$/);
			await expect(page.locator("#fade")).toBeInViewport();
			await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth),
			).toBeLessThanOrEqual(width);
			const copy = page
				.locator("figure")
				.filter({ hasText: "&fade=5" })
				.getByRole("button", { name: /copy/i });
			await copy.focus();
			await expect(copy).toBeFocused();
			await page.keyboard.press("Enter");
			await expect
				.poll(() => page.evaluate(() => navigator.clipboard.readText()))
				.toContain("channel=mrdemonwolf&fade=5");
		});
	}
}
