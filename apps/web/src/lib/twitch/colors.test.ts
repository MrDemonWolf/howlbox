import { describe, expect, test } from "bun:test";
import { contrast } from "../../../e2e/contrast";
import {
	outlinedUserColor,
	readableUserColor,
	userColorOutline,
} from "./colors";

const SURFACES = [
	"#102147",
	"#2c2e38",
	"#06130a",
	"#280e46",
	"#1c1c20",
	"#f2f5fa",
	"#000000",
	"#e4dcff",
	"#101318",
	"#c0c0c0",
	"#e5e2ce",
	"#1b201b",
	"#140e2e",
	"#2b1a52",
	"#e2d0bd",
] as const;

const TWITCH_COLORS = [
	"#0000FF",
	"#FF0000",
	"#8A2BE2",
	"#00FF7F",
	"#B22222",
	"#FF7F50",
	"#9ACD32",
	"#FF4500",
	"#2E8B57",
	"#DAA520",
	"#D2691E",
	"#5F9EA0",
	"#1E90FF",
	"#FF69B4",
	"#00ACED",
] as const;

describe("readableUserColor", () => {
	test("meets AA against every theme surface reference", () => {
		for (const surface of SURFACES) {
			for (const color of TWITCH_COLORS) {
				const readable = readableUserColor(color, surface);
				expect(contrast(readable, surface)).toBeGreaterThanOrEqual(4.5);
			}
		}
	});

	test("preserves a color that already clears AA", () => {
		expect(readableUserColor("#FFFFFF", "#000000")).toBe("#FFFFFF");
		expect(readableUserColor("#000000", "#FFFFFF")).toBe("#000000");
	});

	test("leaves invalid or surface-free colors unchanged", () => {
		expect(readableUserColor("currentColor", "#000000")).toBe("currentColor");
		expect(readableUserColor("#2E8B57")).toBe("#2E8B57");
	});
});

describe("outlinedUserColor", () => {
	// bg=off has no surface, so the ring is what the glyph reads against.
	// Seven of the fifteen defaults failed this before the correction
	// existed; hot pink on its white ring measured 2.65:1.
	test("every Twitch default clears AA against its own outline ring", () => {
		for (const color of TWITCH_COLORS) {
			const corrected = outlinedUserColor(color);
			const ring = userColorOutline(corrected).includes("255 255 255")
				? "#ffffff"
				: "#000000";
			expect(contrast(corrected, ring)).toBeGreaterThanOrEqual(4.5);
		}
	});

	// If correcting a color pushed it across the light/dark threshold it
	// would be measured against one ring and then handed the other.
	test("correction never moves a name onto the opposite ring", () => {
		for (const color of TWITCH_COLORS) {
			expect(userColorOutline(outlinedUserColor(color))).toBe(
				userColorOutline(color),
			);
		}
	});

	test("leaves invalid values alone", () => {
		expect(outlinedUserColor("currentColor")).toBe("currentColor");
	});
});

describe("userColorOutline", () => {
	test("puts a light edge around dark names", () => {
		expect(userColorOutline("#000080")).toContain("255 255 255");
	});

	test("puts a dark edge around light names and invalid values", () => {
		expect(userColorOutline("#FFD700")).toContain("0 0 0");
		expect(userColorOutline("not-a-color")).toContain("0 0 0");
	});
});
