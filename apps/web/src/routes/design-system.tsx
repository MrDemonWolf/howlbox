import { Input } from "@howlbox/ui/components/input";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Field, Fieldset } from "@/components/landing/config-builder/fields";
import { FIELD } from "@/components/landing/config-builder/form-model";
import { HowlBoxMark } from "@/components/landing/howlbox-mark";
import { BackLink, Eyebrow, SiteShell } from "@/components/landing/site-chrome";

export const Route = createFileRoute("/design-system")({
	component: DesignSystemPage,
	head: () => ({
		meta: [
			{ title: "Design system - HowlBox" },
			{
				name: "description",
				content:
					"HowlBox website fonts, colors, spacing, and component examples.",
			},
		],
	}),
});

const COLORS = [
	["Base", "--site-base"],
	["Surface", "--site-surface"],
	["Elevated", "--site-elev"],
	["Primary text", "--site-txt-1"],
	["Secondary text", "--site-txt-2"],
	["Brand fill", "--site-brand"],
	["Brand text", "--site-brand-text"],
	["Control border", "--site-line-strong"],
] as const;

function DesignSystemPage() {
	return (
		<SiteShell>
			<div className="mx-auto max-w-6xl px-6 pt-8 pb-20 sm:pt-12">
				<BackLink />
				<div className="mt-8 max-w-2xl">
					<Eyebrow>Reference</Eyebrow>
					<h1 className="hb-display mt-4 text-balance text-4xl lg:text-5xl">
						Design system
					</h1>
					<p className="hb-text-2 mt-4 text-lg leading-relaxed">
						The fonts, colors, and components used across the HowlBox website.
						Use the theme button in the header to compare light and dark mode.
					</p>
				</div>

				<nav
					aria-label="Design system sections"
					className="my-8 flex flex-wrap gap-3"
				>
					{["Brand", "Typography", "Colors", "Spacing", "Controls"].map(
						(label) => (
							<a
								className="hb-btn hb-btn-sm hb-btn-secondary"
								href={`#${label.toLowerCase()}`}
								key={label}
							>
								{label}
							</a>
						),
					)}
				</nav>

				<div className="grid gap-8">
					<section className="scroll-mt-24" id="brand">
						<Fieldset
							title="Brand"
							hint="A howling wolf inside a rounded box. Use the single-color mark with room around every edge."
						>
							<div className="grid gap-4 sm:grid-cols-2">
								<div className="grid gap-4 rounded-xl border border-[#d8dde4] bg-white p-5 text-[#00688f]">
									<div className="flex items-center gap-6">
										<HowlBoxMark className="size-8 shrink-0" />
										<HowlBoxMark className="size-16 shrink-0" />
									</div>
									<p className="text-sm">Light mode · #00688f on white</p>
								</div>
								<div className="grid gap-4 rounded-xl border border-[#1e2637] bg-[#050912] p-5 text-[#7fd7ff]">
									<div className="flex items-center gap-6">
										<HowlBoxMark className="size-8 shrink-0" />
										<HowlBoxMark className="size-16 shrink-0" />
									</div>
									<p className="text-sm">Dark mode · #7fd7ff on #050912</p>
								</div>
							</div>
							<div>
								<a
									className="hb-btn hb-btn-sm hb-btn-secondary"
									download
									href={`${import.meta.env.BASE_URL}howlbox-mark.svg`}
								>
									Download SVG
								</a>
							</div>
						</Fieldset>
					</section>

					<section className="scroll-mt-24" id="typography">
						<Fieldset
							title="Typography"
							hint="Inter for headings, navigation, and forms. Monospace for URLs and code."
						>
							<div className="grid gap-6">
								<div>
									<p className="hb-text-2 mb-2 text-sm">
										Page heading · 36 / 48px · bold
									</p>
									<p className="hb-display text-4xl lg:text-5xl">
										Make room for chat.
									</p>
								</div>
								<div>
									<p className="hb-text-2 mb-2 text-sm">
										Section heading · 18px · semibold
									</p>
									<p className="font-semibold text-lg">Choose your look</p>
								</div>
								<div>
									<p className="hb-text-2 mb-2 text-sm">
										Body and inputs · 16px · regular
									</p>
									<p className="max-w-prose text-base leading-relaxed">
										Enter your Twitch channel, choose a theme, and copy your
										overlay URL into OBS.
									</p>
								</div>
								<div>
									<p className="hb-text-2 mb-2 text-sm">
										Labels and hints · 14px
									</p>
									<p className="font-medium text-sm">Twitch channel</p>
									<p className="hb-text-2 mt-2 text-sm leading-relaxed">
										Keep instructions close to the field they describe.
									</p>
								</div>
								<code className="hb-text-brand break-all font-mono text-sm">
									?channel=your_channel&amp;theme=wolf
								</code>
							</div>
						</Fieldset>
					</section>

					<section className="scroll-mt-24" id="colors">
						<Fieldset
							title="Colors"
							hint="Use semantic tokens so every surface and control follows the selected theme."
						>
							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
								{COLORS.map(([label, token]) => (
									<div
										className="hb-hairline overflow-hidden rounded-xl border"
										key={token}
									>
										<div
											aria-hidden="true"
											className="hb-hairline h-20 border-b"
											style={{ backgroundColor: `var(${token})` }}
										/>
										<div className="grid gap-1 p-3">
											<p className="font-medium text-sm">{label}</p>
											<code className="hb-text-2 break-all font-mono text-xs">
												{token}
											</code>
										</div>
									</div>
								))}
							</div>
							<p className="hb-text-2 max-w-prose text-sm leading-relaxed">
								Brand fill is paired with <code>--site-brand-ink</code>. Links
								and colored text use <code>--site-brand-text</code>. Control
								boundaries use the stronger border token; card borders use{" "}
								<code>--site-line</code>.
							</p>
						</Fieldset>
					</section>

					<section className="scroll-mt-24" id="spacing">
						<Fieldset
							title="Spacing and shape"
							hint="Use small gaps within a field and larger gaps between settings groups."
						>
							<div className="flex flex-wrap items-end gap-6">
								{[4, 8, 12, 16, 24, 32].map((size) => (
									<div className="grid justify-items-start gap-3" key={size}>
										<div
											aria-hidden="true"
											className="h-8 rounded bg-[color:var(--site-brand)]"
											style={{ width: size }}
										/>
										<span className="hb-text-2 text-sm">{size}px</span>
									</div>
								))}
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<div className="hb-hairline-strong rounded-[var(--site-radius)] border p-5">
									<p className="font-medium">Controls · 0.7rem radius</p>
									<p className="hb-text-2 mt-2 text-sm leading-relaxed">
										44px main controls and inputs. 36px compact buttons.
									</p>
								</div>
								<div className="hb-card p-5">
									<p className="font-medium">Cards · 1.25rem radius</p>
									<p className="hb-text-2 mt-2 text-sm leading-relaxed">
										20px padding on phones, 24px on larger screens. 24px between
										settings groups.
									</p>
								</div>
							</div>
						</Fieldset>
					</section>

					<section className="scroll-mt-24" id="controls">
						<Fieldset
							title="Controls"
							hint="These samples use the same classes and field components as the configurator."
						>
							<div className="flex flex-wrap gap-3">
								<Link className="hb-btn hb-btn-primary" to="/config">
									Build your URL
								</Link>
								<a className="hb-btn hb-btn-secondary" href="#typography">
									Back to typography
								</a>
								<button
									className="hb-btn hb-btn-secondary"
									disabled
									type="button"
								>
									Disabled action
								</button>
							</div>
							<div className="grid gap-5 sm:grid-cols-2">
								<Field
									htmlFor="ds-channel"
									hint="A read-only example of a filled input."
									label="Channel example"
								>
									<Input
										className={FIELD}
										id="ds-channel"
										readOnly
										value="your_channel"
									/>
								</Field>
								<Field
									htmlFor="ds-disabled"
									hint="Disabled fields keep their label and explanation."
									label="Disabled example"
								>
									<Input
										className={FIELD}
										disabled
										id="ds-disabled"
										value="Unavailable"
									/>
								</Field>
							</div>
							<p className="hb-text-2 max-w-prose text-sm leading-relaxed">
								Press Tab to check the focus ring. Each field needs a visible
								label, linked instructions, and a nearby explanation when an
								action is unavailable.
							</p>
						</Fieldset>
					</section>
				</div>

				<aside className="hb-hairline mt-8 border-t pt-6">
					<h2 className="font-semibold text-lg">Website and overlay styles</h2>
					<p className="hb-text-2 mt-3 max-w-prose leading-relaxed">
						This page documents the website's <code>--site-*</code> tokens. OBS
						chat themes keep their own fonts, colors, and <code>--hb-*</code>{" "}
						variables. Preserve the public <code>hb-*</code> classes and data
						attributes when changing the website.
					</p>
				</aside>
			</div>
		</SiteShell>
	);
}
