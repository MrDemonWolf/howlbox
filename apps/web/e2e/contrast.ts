function rgb(hex: string): [number, number, number] {
	const value = hex.replace("#", "");
	return [
		Number.parseInt(value.slice(0, 2), 16),
		Number.parseInt(value.slice(2, 4), 16),
		Number.parseInt(value.slice(4, 6), 16),
	];
}

function luminance(color: string): number {
	const channels = rgb(color).map((value) => {
		const normalized = value / 255;
		return normalized <= 0.04045
			? normalized / 12.92
			: ((normalized + 0.055) / 1.055) ** 2.4;
	});
	return (
		(channels[0] ?? 0) * 0.2126 +
		(channels[1] ?? 0) * 0.7152 +
		(channels[2] ?? 0) * 0.0722
	);
}

export function contrast(foreground: string, background: string): number {
	const first = luminance(foreground);
	const second = luminance(background);
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
