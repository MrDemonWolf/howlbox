import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

import { SITE_BASE, SITE_URL } from "@/lib/site";

export function baseOptions(): BaseLayoutProps {
	return {
		nav: {
			title: (
				<span className="inline-flex items-center gap-2.5">
					<span
						aria-hidden="true"
						className="size-8 shrink-0 bg-current text-fd-primary"
						style={{
							maskImage: `url(${SITE_BASE}/howlbox-mark.svg)`,
							maskSize: "contain",
							maskRepeat: "no-repeat",
						}}
					/>
					<span className="font-semibold tracking-tight">HowlBox</span>
				</span>
			),
			url: "/",
			transparentMode: "top",
		},
		githubUrl: "https://github.com/MrDemonWolf/howlbox",
		links: [
			{
				text: "Design system",
				url: `${SITE_URL}/design-system/`,
			},
			{
				text: "Configurator",
				url: `${SITE_URL}/config/`,
			},
		],
		searchToggle: { enabled: true },
		themeSwitch: { enabled: true, mode: "light-dark-system" },
	};
}
