import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
} from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";

import { RootErrorFallback } from "@/components/error-fallbacks";

import "../index.css";

export type RouterAppContext = Record<string, never>;

export const Route = createRootRouteWithContext<RouterAppContext>()({
	component: RootComponent,
	// last-resort boundary: any route that throws while rendering (or whose
	// lazy chunk fails to load) lands here instead of a blank page
	errorComponent: RootErrorFallback,
	// The static route HTML owns descriptions and social tags.
	head: () => ({
		meta: [{ title: "HowlBox: Twitch chat overlay for OBS, no account" }],
	}),
});

function RootComponent() {
	// next-themes was already a dependency (sonner reads useTheme); it owns
	// the light/dark class on <html> and its persistence. main.tsx paints
	// the same class synchronously so the first frame is not the wrong mode.
	return (
		<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
			<HeadContent />
			<Outlet />
		</ThemeProvider>
	);
}
