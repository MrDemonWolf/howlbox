import { expect, type Page, test, type WebSocketRoute } from "@playwright/test";
import { mockChat, providerBody } from "../../../scripts/mock-chat";
import { THEME_VARIANTS, THEMES } from "../src/lib/overlay/config";
import { contrast } from "./contrast";

async function offlineChat(page: Page, failed = "") {
	const sockets: WebSocketRoute[] = [];
	const requests: URL[] = [];
	await mockChat(page, (socket) => {
		if (!sockets.includes(socket)) sockets.push(socket);
	});
	await page.route("**/*", (route) => {
		const url = new URL(route.request().url());
		if (url.hostname === "127.0.0.1") return route.continue();
		requests.push(url);
		const body = providerBody(url);
		return url.hostname === failed || body === undefined
			? route.abort()
			: route.fulfill({ json: body });
	});
	return { sockets, requests };
}
function message(id: number) {
	return `@id=row-${id};display-name=Viewer;color=#000000;badges= :viewer!viewer@viewer.tmi.twitch.tv PRIVMSG #bench :line ${id}\r\n`;
}

test("sample feed switches to one live connection and recovers after disconnect", async ({
	page,
}) => {
	const { sockets } = await offlineChat(page);
	await page.goto("./overlay/?channel=bench&demo=true");
	await expect(page.locator(".hb-demo-tag")).toBeVisible();
	await expect(page.locator(".hb-message").first()).toBeVisible();
	expect(sockets).toHaveLength(0);
	await page.goto("./overlay/?channel=bench&delay=1");
	await expect.poll(() => sockets.length).toBe(1);
	await expect(page.locator(".hb-demo-tag")).toHaveCount(0);
	const rows = page.locator(".hb-message");
	sockets[0].send(
		message(1) +
			"@login=viewer;target-msg-id=row-1 :tmi.twitch.tv CLEARMSG #bench :line 1\r\n" +
			message(2) +
			message(2),
	);
	await expect(rows).toHaveText([/line 2/]);
	await page.evaluate(() => {
		for (const visible of [false, true])
			window.dispatchEvent(
				new CustomEvent("obsSourceVisibleChanged", { detail: { visible } }),
			);
	});
	expect(sockets).toHaveLength(1);
	await sockets[0].close({ code: 1001, reason: "offline" });
	await expect
		.poll(
			async () =>
				sockets.length === 2 || (await page.locator(".hb-status").isVisible()),
		)
		.toBe(true);
	await page.evaluate(() => window.dispatchEvent(new Event("online")));
	await expect.poll(() => sockets.length).toBe(2);
	sockets[1].send(message(3));
	await expect(rows.filter({ hasText: "line 3" })).toHaveCount(1);
	await expect(rows.filter({ hasText: "line 1" })).toHaveCount(0);
	await expect(page.locator(".hb-status")).toHaveCount(0);
});

for (const host of [
	"7tv.io",
	"api.betterttv.net",
	"api.frankerfacez.com",
	"api.ivr.fi",
]) {
	test(`chat survives blocked ${host} and unavailable storage`, async ({
		page,
	}) => {
		await page.addInitScript(() =>
			Object.defineProperty(window, "localStorage", {
				get() {
					throw new DOMException("blocked", "SecurityError");
				},
			}),
		);
		const { sockets, requests } = await offlineChat(page, host);
		await page.goto("./overlay/?channel=bench&max=50");
		await expect.poll(() => sockets.length).toBe(1);
		await expect
			.poll(() => requests.some((url) => url.hostname === host))
			.toBe(true);
		sockets[0].send(Array.from({ length: 60 }, (_, i) => message(i)).join(""));
		const rows = page.locator(".hb-message");
		await expect(rows.last()).toContainText("line 59");
		await expect(rows).toHaveCount(50);
		expect(
			requests.some(
				(url) =>
					url.hostname === "pronouns.alejo.io" || url.href.includes("viewer"),
			),
		).toBe(false);
		expect(sockets).toHaveLength(1);
	});
}

test("200 rows retain newest messages and fade on schedule", async ({
	page,
}) => {
	const { sockets } = await offlineChat(page);
	await page.goto("./overlay/?channel=bench&max=200&fade=2&animate=false");
	await expect.poll(() => sockets.length).toBe(1);
	sockets[0].send(Array.from({ length: 210 }, (_, i) => message(i)).join(""));
	const rows = page.locator(".hb-message");
	await expect(rows).toHaveCount(200);
	await expect(rows.last()).toContainText("line 209");
	await expect(rows.last()).toHaveCSS("opacity", "1");
	const bytes = await page.evaluate(() =>
		performance
			.getEntriesByType("resource")
			.reduce(
				(total, entry) =>
					total +
					(entry.name.endsWith(".js")
						? (entry as PerformanceResourceTiming).decodedBodySize
						: 0),
				0,
			),
	);
	expect(bytes).toBeGreaterThan(0);
	expect(bytes).toBeLessThanOrEqual(350 * 1024);
	await expect(rows).toHaveCount(0);
});

test("each theme loads readable text with reduced motion", async ({ page }) => {
	test.setTimeout(150000);
	await offlineChat(page);
	await page.emulateMedia({ reducedMotion: "reduce" });
	for (const theme of THEMES) {
		for (const variant of ["", ...THEME_VARIANTS[theme]])
			await test.step(theme + variant, async () => {
				await page.goto(
					`./overlay/?demo=true&theme=${theme}&variant=${variant}&bg=panel&scroll=ticker&size=50`,
				);
				const root = page.locator(".hb-root");
				await expect(root).toHaveAttribute("data-theme", theme);
				await expect(root).not.toHaveAttribute("data-scroll", "ticker");
				const text = page.locator(".hb-message .hb-text").first();
				await expect(text).toBeVisible();
				if (variant)
					await expect(root).toHaveAttribute("data-variant", variant);
				if (theme !== "wolf")
					await expect
						.poll(() =>
							page.evaluate(
								(name) =>
									Array.from(document.styleSheets).some((sheet) =>
										Array.from(sheet.cssRules).some((rule) =>
											rule.cssText.includes(`data-theme="${name}"`),
										),
									),
								theme,
							),
						)
						.toBe(true);
				const { size, ink, stops } = await text.evaluate((el) => {
					const css = getComputedStyle(el);
					const ctx = document.createElement("canvas").getContext("2d");
					if (!ctx) throw new Error("Missing canvas");
					function hex(value: string) {
						if (!ctx || !CSS.supports("color", value)) throw new Error(value);
						ctx.fillStyle = value;
						return ctx.fillStyle;
					}
					const surface = css.getPropertyValue("--hb-surface-solid").trim();
					return {
						size: Number.parseFloat(css.fontSize),
						ink: hex(css.color),
						stops: (surface.match(/#[a-f0-9]+/gi) ?? [surface]).map(hex),
					};
				});
				expect(size).toBeGreaterThanOrEqual(12);
				for (const stop of stops)
					expect(contrast(ink, stop), theme + variant).toBeGreaterThanOrEqual(
						4.5,
					);
			});
	}
});
