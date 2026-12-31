import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import type { OverlayParams } from "./config";
import { OVERLAY_PARAM_KEYS } from "./params";
import { parseOverlaySearch } from "./parse-search";
import { parseOverlayUrl } from "./url";

test("each URL setting has a stable anchor, current default and working example", () => {
	const source = readFileSync(
		new URL("../../../../docs/content/docs/url-reference.mdx", import.meta.url),
		"utf8",
	);
	const defaults = parseOverlaySearch(new URLSearchParams());
	const sections = source.split('<span id="param-').slice(1);
	expect(sections).toHaveLength(OVERLAY_PARAM_KEYS.length);
	for (const name of OVERLAY_PARAM_KEYS) {
		const key = name as keyof OverlayParams;
		const section = sections.find((part) => part.startsWith(`${key}"></span>`));
		expect(section, key).toBeDefined();
		const value = defaults[key];
		const label =
			key === "variant"
				? "theme default"
				: value === undefined || value === "" || Array.isArray(value)
					? "none"
					: `\`${value}\``;
		expect(section).toContain(`**Default** ${label}\n`);
		const sample = section?.match(/```text\n([^\n]+)/)?.[1] ?? "";
		const url = new URL(sample);
		expect(url.pathname).toBe("/overlay/");
		const parsed = parseOverlaySearch(url.searchParams);
		expect(parsed).toEqual(parseOverlayUrl(sample));
		expect(parsed[key], key).not.toEqual(value);
	}
});
